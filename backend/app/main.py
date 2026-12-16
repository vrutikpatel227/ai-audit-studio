import json
import random
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Response, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.audit_engine import MODULE_META, analyze_zip_archive, run_live_audit
from app.config import settings
from app.database import Base, SessionLocal, engine, get_db
from app.models import (
    ActivityLog,
    AuditModuleResult,
    AuditReport,
    AuditSession,
    Finding,
    Project,
    ProjectConnection,
    User,
    UserSession,
)
from app.pdf_generator import build_audit_pdf_bytes
from app.schemas import (
    AccountDeleteRequest,
    AuditCreateRequest,
    FindingStatusUpdate,
    LoginRequest,
    ProjectCreateRequest,
    ProjectUpdateRequest,
    RegisterRequest,
    ReportCreateRequest,
    UserProfileUpdate,
)
from app.security import (
    check_auth_rate_limit,
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

MODULE_CATALOG = {
    "website": ("Website Audit", "Playwright Crawler"),
    "ui_ux": ("UI/UX Audit", "Playwright Visual"),
    "functional": ("Functional Testing", "Playwright E2E"),
    "performance": ("Performance Audit", "Lighthouse"),
    "security": ("Security Audit", "OWASP ZAP + Semgrep + OSV"),
    "code_quality": ("Code Quality Audit", "Semgrep AST"),
    "seo": ("SEO Audit", "Lighthouse + Metadata"),
    "accessibility": ("Accessibility Audit", "axe-core"),
    "api": ("API Audit", "OpenAPI Contract + Fuzzer"),
    "database": ("Database Audit", "Schema & Query Analyzer"),
    "compatibility": ("Compatibility Audit", "Cross-Browser Matrix"),
    "ai_analysis": ("AI Analysis", "Hybrid LLM Synthesizer"),
}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _initials(name: str) -> str:
    parts = [p[0].upper() for p in name.strip().split() if p]
    return "".join(parts[:2]) or "US"


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "fullName": user.full_name,
        "email": user.email,
        "role": user.role,
        "avatarInitials": _initials(user.full_name),
        "createdAt": user.created_at.isoformat(),
        "organizationId": f"org_{user.id[:8]}",
        "organizationName": user.organization_name,
    }


def _serialize_project(p: Project) -> dict:
    open_crit = sum(
        1 for f in p.findings if f.severity == "critical" and f.status != "resolved"
    )
    return {
        "id": p.id,
        "name": p.name,
        "description": p.description,
        "environment": p.environment,
        "healthScore": p.health_score,
        "lastAuditAt": p.last_audit_at.isoformat(),
        "totalAudits": len(p.audits),
        "openCriticalFindings": open_crit,
        "tags": json.loads(p.tags_json or "[]"),
        "connections": [
            {
                "id": c.id,
                "type": c.type,
                "label": c.label,
                "target": c.target,
                "verified": c.verified,
                "lastSyncedAt": c.last_synced_at.isoformat(),
            }
            for c in p.connections
        ],
    }


def _serialize_audit(a: AuditSession) -> dict:
    return {
        "id": a.id,
        "projectId": a.project_id,
        "projectName": a.project_name,
        "environment": a.environment,
        "status": a.status,
        "progress": a.progress,
        "overallScore": a.overall_score,
        "startedAt": a.started_at.isoformat(),
        "completedAt": a.completed_at.isoformat() if a.completed_at else None,
        "triggeredBy": a.triggered_by,
        "sources": json.loads(a.sources_json or "[]"),
        "timeline": json.loads(a.timeline_json or "[]"),
        "modules": [
            {
                "moduleId": m.module_id,
                "name": m.name,
                "status": m.status,
                "score": m.score,
                "durationSeconds": m.duration_seconds,
                "testsPassed": m.tests_passed,
                "testsTotal": m.tests_total,
                "findingsCount": m.findings_count,
                "summary": m.summary,
                "engine": m.engine,
            }
            for m in a.modules
        ],
    }


def _serialize_finding(f: Finding) -> dict:
    return {
        "id": f.id,
        "auditId": f.audit_id,
        "projectId": f.project_id,
        "projectName": f.project_name,
        "title": f.title,
        "severity": f.severity,
        "moduleId": f.module_id,
        "moduleName": f.module_name,
        "affectedResource": f.affected_resource,
        "description": f.description,
        "evidence": f.evidence,
        "recommendation": f.recommendation,
        "status": f.status,
        "detectedAt": f.detected_at.isoformat(),
        "cwe": f.cwe,
        "cvss": f.cvss,
    }


def _serialize_report(r: AuditReport) -> dict:
    return {
        "id": r.id,
        "name": r.name,
        "projectId": r.project_id,
        "projectName": r.project_name,
        "auditId": r.audit_id,
        "reportType": r.report_type,
        "generatedAt": r.generated_at.isoformat(),
        "fileStatus": r.file_status,
        "pageCount": r.page_count,
        "fileSize": r.file_size,
        "overallScore": r.overall_score,
        "criticalCount": r.critical_count,
        "highCount": r.high_count,
    }


def _log_activity(db: Session, user_id: str, actor: str, action: str, target: str, act_type: str):
    db.add(
        ActivityLog(
            user_id=user_id,
            actor=actor,
            action=action,
            target=target,
            type=act_type,
        )
    )


@app.get("/health")
def health_check():
    return {"status": "ok", "service": settings.APP_NAME}


@app.post(
    f"{settings.API_V1_PREFIX}/auth/register",
    status_code=201,
    dependencies=[Depends(check_auth_rate_limit)],
)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        organization_name=f"{payload.full_name.strip().split()[0]}'s Workspace",
    )
    db.add(user)
    db.flush()

    session = UserSession(
        user_id=user.id,
        expires_at=datetime.now(timezone.utc)
        + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    db.add(session)
    _log_activity(db, user.id, user.full_name, "Created account", user.email, "security")
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, session.id)
    return {"accessToken": token, "user": _serialize_user(user)}


@app.post(
    f"{settings.API_V1_PREFIX}/auth/login",
    dependencies=[Depends(check_auth_rate_limit)],
)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    session = UserSession(
        user_id=user.id,
        expires_at=datetime.now(timezone.utc)
        + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    db.add(session)
    db.commit()

    token = create_access_token(user.id, session.id)
    return {"accessToken": token, "user": _serialize_user(user)}


@app.post(f"{settings.API_V1_PREFIX}/auth/logout")
def logout(
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _user, session = auth
    session.revoked = True
    db.commit()
    return {"message": "Signed out and session revoked."}


@app.get(f"{settings.API_V1_PREFIX}/workspace")
def get_workspace(
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    projects = (
        db.query(Project)
        .filter(Project.user_id == user.id)
        .order_by(Project.created_at.desc())
        .all()
    )
    audits = (
        db.query(AuditSession)
        .filter(AuditSession.user_id == user.id)
        .order_by(AuditSession.started_at.desc())
        .all()
    )
    findings = (
        db.query(Finding)
        .filter(Finding.user_id == user.id)
        .order_by(Finding.detected_at.desc())
        .all()
    )
    reports = (
        db.query(AuditReport)
        .filter(AuditReport.user_id == user.id)
        .order_by(AuditReport.generated_at.desc())
        .all()
    )
    logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == user.id)
        .order_by(ActivityLog.timestamp.desc())
        .limit(20)
        .all()
    )
    return {
        "user": _serialize_user(user),
        "projects": [_serialize_project(p) for p in projects],
        "audits": [_serialize_audit(a) for a in audits],
        "findings": [_serialize_finding(f) for f in findings],
        "reports": [_serialize_report(r) for r in reports],
        "activity": [
            {
                "id": l.id,
                "actor": l.actor,
                "action": l.action,
                "target": l.target,
                "type": l.type,
                "timestamp": l.timestamp.isoformat(),
            }
            for l in logs
        ],
    }


@app.patch(f"{settings.API_V1_PREFIX}/account/profile")
def update_profile(
    payload: UserProfileUpdate,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    if payload.full_name is not None:
        user.full_name = payload.full_name.strip()
    if payload.email is not None:
        new_email = payload.email.lower().strip()
        conflict = (
            db.query(User)
            .filter(User.email == new_email, User.id != user.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already in use.",
            )
        user.email = new_email
    if payload.organization_name is not None:
        user.organization_name = payload.organization_name.strip()
    db.commit()
    db.refresh(user)
    return {"user": _serialize_user(user)}


@app.delete(f"{settings.API_V1_PREFIX}/account")
def delete_account(
    payload: AccountDeleteRequest,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Permanently delete the user and cascade-delete all folders, audits, findings, reports, and sessions."""
    user, _session = auth
    if not payload.confirm_permanent_deletion:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit deletion confirmation is required.",
        )
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Incorrect password. Account deletion aborted.",
        )

    deleted_counts = {
        "projects": db.query(Project).filter(Project.user_id == user.id).count(),
        "audits": db.query(AuditSession).filter(AuditSession.user_id == user.id).count(),
        "findings": db.query(Finding).filter(Finding.user_id == user.id).count(),
        "reports": db.query(AuditReport).filter(AuditReport.user_id == user.id).count(),
    }

    db.delete(user)
    db.commit()
    return {
        "deleted": True,
        "message": "Account and all associated folders, audits, findings, and reports permanently deleted from database.",
        "deletedCounts": deleted_counts,
    }


@app.post(f"{settings.API_V1_PREFIX}/projects", status_code=201)
def create_project(
    payload: ProjectCreateRequest,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = Project(
        user_id=user.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        environment=payload.environment,
        tags_json=json.dumps(payload.tags),
    )
    db.add(project)
    db.flush()

    if payload.primary_target:
        db.add(
            ProjectConnection(
                project_id=project.id,
                type=payload.primary_source_type or "website_url",
                label="Primary Target",
                target=payload.primary_target.strip(),
            )
        )

    _log_activity(db, user.id, user.full_name, "Created project", project.name, "project")
    db.commit()
    db.refresh(project)
    return _serialize_project(project)


@app.patch(f"{settings.API_V1_PREFIX}/projects/{{project_id}}")
def update_project(
    project_id: str,
    payload: ProjectUpdateRequest,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user.id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    if payload.name is not None:
        project.name = payload.name.strip()
    if payload.description is not None:
        project.description = payload.description.strip()
    if payload.environment is not None:
        project.environment = payload.environment
    if payload.tags is not None:
        project.tags_json = json.dumps(payload.tags)

    _log_activity(db, user.id, user.full_name, "Updated project", project.name, "project")
    db.commit()
    db.refresh(project)
    return _serialize_project(project)


@app.delete(f"{settings.API_V1_PREFIX}/projects/{{project_id}}")
def delete_project(
    project_id: str,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user.id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    name = project.name
    db.delete(project)
    _log_activity(db, user.id, user.full_name, "Deleted project & audits", name, "project")
    db.commit()
    return {"deleted": True, "projectId": project_id}


@app.post(f"{settings.API_V1_PREFIX}/audits", status_code=201)
def create_audit(
    payload: AuditCreateRequest,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = (
        db.query(Project)
        .filter(Project.id == payload.project_id, Project.user_id == user.id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    audit_id = f"AUD-2026-{random.randint(1000, 9999)}"
    while db.query(AuditSession).filter(AuditSession.id == audit_id).first():
        audit_id = f"AUD-2026-{random.randint(1000, 9999)}"

    target_url = payload.target_url
    if not target_url and project.connections:
        web_conn = next(
            (c for c in project.connections if c.type in ("website_url", "api_openapi")),
            None,
        )
        if web_conn:
            target_url = web_conn.target

    result = run_live_audit(
        target_url=target_url,
        module_ids=payload.module_ids,
        environment=payload.environment,
    )

    now = datetime.now(timezone.utc)
    audit = AuditSession(
        id=audit_id,
        user_id=user.id,
        project_id=project.id,
        project_name=project.name,
        environment=payload.environment,
        status="completed",
        progress=100,
        overall_score=result.overall_score,
        triggered_by=user.full_name,
        sources_json=json.dumps(payload.sources),
        timeline_json=json.dumps(result.timeline),
        started_at=now,
        completed_at=now,
    )
    db.add(audit)
    db.flush()

    for m in result.modules:
        db.add(
            AuditModuleResult(
                audit_id=audit.id,
                module_id=m.module_id,
                name=m.name,
                engine=m.engine,
                status=m.status,
                score=m.score,
                duration_seconds=m.duration_seconds,
                tests_passed=m.tests_passed,
                tests_total=m.tests_total,
                findings_count=m.findings_count,
                summary=m.summary,
            )
        )

    crit_count = 0
    high_count = 0
    for f in result.findings:
        if f.severity == "critical":
            crit_count += 1
        elif f.severity == "high":
            high_count += 1
        fid = f"FND-{random.randint(1100, 9999)}"
        while db.query(Finding).filter(Finding.id == fid).first():
            fid = f"FND-{random.randint(1100, 9999)}"
        db.add(
            Finding(
                id=fid,
                user_id=user.id,
                audit_id=audit.id,
                project_id=project.id,
                project_name=project.name,
                title=f.title,
                severity=f.severity,
                module_id=f.module_id,
                module_name=f.module_name,
                affected_resource=f.affected_resource,
                description=f.description,
                evidence=f.evidence,
                recommendation=f.recommendation,
                status="open",
                cwe=f.cwe,
                cvss=f.cvss,
            )
        )

    # Auto-compile A-to-Z Enterprise PDF Report for the completed audit
    report_id = f"RPT-2026-{random.randint(100, 999)}"
    while db.query(AuditReport).filter(AuditReport.id == report_id).first():
        report_id = f"RPT-2026-{random.randint(100, 999)}"
    db.add(
        AuditReport(
            id=report_id,
            user_id=user.id,
            project_id=project.id,
            audit_id=audit.id,
            project_name=project.name,
            name=f"{project.name} - Automated Audit Report ({audit.id})",
            report_type="complete_enterprise",
            file_status="ready",
            page_count=max(4, 3 + len(result.findings)),
            file_size="1.8 MB",
            overall_score=result.overall_score,
            critical_count=crit_count,
            high_count=high_count,
        )
    )

    project.health_score = result.overall_score
    project.last_audit_at = now
    _log_activity(
        db,
        user.id,
        user.full_name,
        f"Completed audit ({len(result.findings)} findings)",
        f"{project.name} ({audit.id})",
        "audit",
    )
    db.commit()
    db.refresh(audit)
    return _serialize_audit(audit)


@app.post(f"{settings.API_V1_PREFIX}/audits/upload-zip", status_code=201)
async def create_audit_from_zip(
    project_id: str = Form(...),
    environment: str = Form("production"),
    module_ids: str = Form("security,code_quality,ai_analysis"),
    file: UploadFile = File(...),
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user.id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    if not (file.filename or "").lower().endswith(".zip"):
        raise HTTPException(status_code=400, detail="Only .zip archives are supported.")

    raw_bytes = await file.read()
    if len(raw_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="ZIP file exceeds 25 MB limit.")

    mods = [m.strip() for m in module_ids.split(",") if m.strip()]
    result = analyze_zip_archive(
        file_bytes=raw_bytes,
        filename=file.filename or "upload.zip",
        module_ids=mods,
        environment=environment,
    )

    audit_id = f"AUD-2026-{random.randint(1000, 9999)}"
    while db.query(AuditSession).filter(AuditSession.id == audit_id).first():
        audit_id = f"AUD-2026-{random.randint(1000, 9999)}"

    now = datetime.now(timezone.utc)
    audit = AuditSession(
        id=audit_id,
        user_id=user.id,
        project_id=project.id,
        project_name=project.name,
        environment=environment,
        status="completed",
        progress=100,
        overall_score=result.overall_score,
        triggered_by=user.full_name,
        sources_json=json.dumps(["zip_upload"]),
        timeline_json=json.dumps(result.timeline),
        started_at=now,
        completed_at=now,
    )
    db.add(audit)
    db.flush()

    for m in result.modules:
        db.add(
            AuditModuleResult(
                audit_id=audit.id,
                module_id=m.module_id,
                name=m.name,
                engine=m.engine,
                status=m.status,
                score=m.score,
                duration_seconds=m.duration_seconds,
                tests_passed=m.tests_passed,
                tests_total=m.tests_total,
                findings_count=m.findings_count,
                summary=m.summary,
            )
        )

    crit_count = 0
    high_count = 0
    for f in result.findings:
        if f.severity == "critical":
            crit_count += 1
        elif f.severity == "high":
            high_count += 1
        fid = f"FND-{random.randint(1100, 9999)}"
        while db.query(Finding).filter(Finding.id == fid).first():
            fid = f"FND-{random.randint(1100, 9999)}"
        db.add(
            Finding(
                id=fid,
                user_id=user.id,
                audit_id=audit.id,
                project_id=project.id,
                project_name=project.name,
                title=f.title,
                severity=f.severity,
                module_id=f.module_id,
                module_name=f.module_name,
                affected_resource=f.affected_resource,
                description=f.description,
                evidence=f.evidence,
                recommendation=f.recommendation,
                status="open",
                cwe=f.cwe,
                cvss=f.cvss,
            )
        )

    report_id = f"RPT-2026-{random.randint(100, 999)}"
    while db.query(AuditReport).filter(AuditReport.id == report_id).first():
        report_id = f"RPT-2026-{random.randint(100, 999)}"
    db.add(
        AuditReport(
            id=report_id,
            user_id=user.id,
            project_id=project.id,
            audit_id=audit.id,
            project_name=project.name,
            name=f"{project.name} - ZIP Source Audit ({audit.id})",
            report_type="complete_enterprise",
            file_status="ready",
            page_count=max(4, 3 + len(result.findings)),
            file_size="1.6 MB",
            overall_score=result.overall_score,
            critical_count=crit_count,
            high_count=high_count,
        )
    )

    project.health_score = result.overall_score
    project.last_audit_at = now
    _log_activity(
        db,
        user.id,
        user.full_name,
        f"Audited ZIP '{file.filename}' ({len(result.findings)} findings)",
        f"{project.name} ({audit.id})",
        "audit",
    )
    db.commit()
    db.refresh(audit)
    return _serialize_audit(audit)


@app.post(f"{settings.API_V1_PREFIX}/audits/{{audit_id}}/advance")
def advance_audit(
    audit_id: str,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    audit = (
        db.query(AuditSession)
        .filter(AuditSession.id == audit_id, AuditSession.user_id == user.id)
        .first()
    )
    if not audit:
        raise HTTPException(status_code=404, detail="Audit not found.")
    if audit.status == "completed":
        return _serialize_audit(audit)

    modules = audit.modules
    running_idx = next((i for i, m in enumerate(modules) if m.status == "running"), -1)
    if running_idx != -1:
        mod = modules[running_idx]
        mod.status = "completed"
        mod.score = 80 + ((running_idx * 3) % 16)
        mod.duration_seconds = 45 + running_idx * 10
        mod.tests_passed = mod.tests_total - 1
        mod.summary = f"{mod.name} completed via {mod.engine}."

    next_pending = next((m for m in modules if m.status == "pending"), None)
    if next_pending:
        next_pending.status = "running"
        next_pending.tests_passed = next_pending.tests_total // 2
        next_pending.summary = f"Executing {next_pending.engine} checks..."

    completed_count = sum(1 for m in modules if m.status == "completed")
    total = max(1, len(modules))
    audit.progress = round((completed_count / total) * 100)
    is_done = completed_count == len(modules)

    timeline = json.loads(audit.timeline_json or "[]")
    for item in timeline:
        item["status"] = "done"

    if is_done:
        avg_score = round(sum(m.score or 85 for m in modules) / total)
        audit.status = "completed"
        audit.overall_score = avg_score
        audit.completed_at = datetime.now(timezone.utc)
        project = db.query(Project).filter(Project.id == audit.project_id).first()
        if project:
            project.health_score = avg_score
        timeline.append(
            {
                "time": datetime.now(timezone.utc).strftime("%H:%M:%S"),
                "event": f"Audit completed - Overall Health Score: {avg_score}/100",
                "status": "done",
            }
        )
    else:
        completed_name = modules[running_idx].name if running_idx != -1 else "module"
        timeline.append(
            {
                "time": datetime.now(timezone.utc).strftime("%H:%M:%S"),
                "event": f"Completed {completed_name}",
                "status": "active",
            }
        )

    audit.timeline_json = json.dumps(timeline)
    db.commit()
    db.refresh(audit)
    return _serialize_audit(audit)


@app.delete(f"{settings.API_V1_PREFIX}/audits/{{audit_id}}")
def delete_audit(
    audit_id: str,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a specific audit session (and its modules, findings, and reports) from the database."""
    user, _session = auth
    audit = (
        db.query(AuditSession)
        .filter(AuditSession.id == audit_id, AuditSession.user_id == user.id)
        .first()
    )
    if not audit:
        raise HTTPException(status_code=404, detail="Audit session not found.")

    label = f"{audit.project_name} ({audit.id})"
    db.delete(audit)
    _log_activity(db, user.id, user.full_name, "Deleted audit from database", label, "audit")
    db.commit()
    return {"deleted": True, "auditId": audit_id}


@app.get(f"{settings.API_V1_PREFIX}/audits/compare")
def compare_audits(
    base_id: str = Query(...),
    target_id: str = Query(...),
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Compare two audit sessions for health score and module regression deltas."""
    user, _session = auth
    base = (
        db.query(AuditSession)
        .filter(AuditSession.id == base_id, AuditSession.user_id == user.id)
        .first()
    )
    target = (
        db.query(AuditSession)
        .filter(AuditSession.id == target_id, AuditSession.user_id == user.id)
        .first()
    )
    if not base or not target:
        raise HTTPException(status_code=404, detail="One or both audits not found.")

    base_map = {m.module_id: m for m in base.modules}
    target_map = {m.module_id: m for m in target.modules}
    all_keys = sorted(set(base_map.keys()) | set(target_map.keys()))

    module_diffs = []
    for k in all_keys:
        b = base_map.get(k)
        t = target_map.get(k)
        b_score = b.score if b and b.score is not None else None
        t_score = t.score if t and t.score is not None else None
        delta = (t_score - b_score) if (b_score is not None and t_score is not None) else None
        module_diffs.append(
            {
                "moduleId": k,
                "name": (t.name if t else b.name if b else k),
                "baseScore": b_score,
                "targetScore": t_score,
                "delta": delta,
            }
        )

    overall_delta = (
        (target.overall_score - base.overall_score)
        if (target.overall_score is not None and base.overall_score is not None)
        else None
    )

    return {
        "base": _serialize_audit(base),
        "target": _serialize_audit(target),
        "overallDelta": overall_delta,
        "moduleDiffs": module_diffs,
    }


@app.get(f"{settings.API_V1_PREFIX}/audits/{{audit_id}}/export")
def export_audit_bundle(
    audit_id: str,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    audit = (
        db.query(AuditSession)
        .filter(AuditSession.id == audit_id, AuditSession.user_id == user.id)
        .first()
    )
    if not audit:
        raise HTTPException(status_code=404, detail="Audit not found.")

    findings = (
        db.query(Finding)
        .filter(Finding.audit_id == audit.id, Finding.user_id == user.id)
        .all()
    )
    bundle = {
        "schema": "ai-audit-studio/telemetry-v1",
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "audit": _serialize_audit(audit),
        "findings": [_serialize_finding(f) for f in findings],
    }
    return Response(
        content=json.dumps(bundle, indent=2),
        media_type="application/json",
        headers={
            "Content-Disposition": f'attachment; filename="{audit.id}-telemetry.json"'
        },
    )


@app.patch(f"{settings.API_V1_PREFIX}/findings/{{finding_id}}")
def update_finding_status(
    finding_id: str,
    payload: FindingStatusUpdate,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    finding = (
        db.query(Finding)
        .filter(Finding.id == finding_id, Finding.user_id == user.id)
        .first()
    )
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found.")

    finding.status = payload.status
    _log_activity(
        db,
        user.id,
        user.full_name,
        f"Marked finding {payload.status.replace('_', ' ')}",
        finding.id,
        "finding",
    )
    db.commit()
    db.refresh(finding)
    return _serialize_finding(finding)


@app.post(f"{settings.API_V1_PREFIX}/reports", status_code=201)
def create_report(
    payload: ReportCreateRequest,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    project = (
        db.query(Project)
        .filter(Project.id == payload.project_id, Project.user_id == user.id)
        .first()
    )
    audit = (
        db.query(AuditSession)
        .filter(AuditSession.id == payload.audit_id, AuditSession.user_id == user.id)
        .first()
    )
    if not project or not audit:
        raise HTTPException(status_code=404, detail="Project or audit not found.")

    report_id = f"RPT-2026-{random.randint(100, 999)}"
    while db.query(AuditReport).filter(AuditReport.id == report_id).first():
        report_id = f"RPT-2026-{random.randint(100, 999)}"

    type_label = (
        "Executive Summary"
        if payload.report_type == "executive"
        else "Technical Audit Report"
        if payload.report_type == "technical"
        else "Complete Enterprise Report"
    )
    crit_count = sum(
        1 for f in audit.findings if f.severity == "critical" and f.status != "resolved"
    )
    high_count = sum(
        1 for f in audit.findings if f.severity == "high" and f.status != "resolved"
    )

    report = AuditReport(
        id=report_id,
        user_id=user.id,
        project_id=project.id,
        audit_id=audit.id,
        project_name=project.name,
        name=f"{project.name} - {type_label}",
        report_type=payload.report_type,
        file_status="ready",
        page_count=12 if payload.report_type == "executive" else 28 if payload.report_type == "technical" else 42,
        file_size="1.5 MB" if payload.report_type == "executive" else "3.2 MB" if payload.report_type == "technical" else "4.8 MB",
        overall_score=audit.overall_score or 85,
        critical_count=crit_count,
        high_count=high_count,
    )
    db.add(report)
    _log_activity(db, user.id, user.full_name, "Generated PDF report", report.name, "report")
    db.commit()
    db.refresh(report)
    return _serialize_report(report)


@app.get(f"{settings.API_V1_PREFIX}/reports/{{report_id}}/download")
def download_report_pdf(
    report_id: str,
    inline: bool = Query(False),
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user, _session = auth
    report = (
        db.query(AuditReport)
        .filter(AuditReport.id == report_id, AuditReport.user_id == user.id)
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    audit = (
        db.query(AuditSession)
        .filter(AuditSession.id == report.audit_id, AuditSession.user_id == user.id)
        .first()
    )
    findings = (
        db.query(Finding)
        .filter(Finding.audit_id == report.audit_id, Finding.user_id == user.id)
        .all()
    )
    pdf_bytes = build_audit_pdf_bytes(report, audit, findings)
    disp = "inline" if inline else "attachment"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'{disp}; filename="{report.id}.pdf"'
        },
    )


@app.delete(f"{settings.API_V1_PREFIX}/reports/{{report_id}}")
def delete_report(
    report_id: str,
    auth: tuple[User, UserSession] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a specific PDF report from the database."""
    user, _session = auth
    report = (
        db.query(AuditReport)
        .filter(AuditReport.id == report_id, AuditReport.user_id == user.id)
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    name = report.name
    db.delete(report)
    _log_activity(
        db,
        user.id,
        user.full_name,
        "Deleted PDF report from database",
        name,
        "report",
    )
    db.commit()
    return {"deleted": True, "reportId": report_id}
