import json
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models import (
    ActivityLog,
    AuditModuleResult,
    AuditReport,
    AuditSession,
    Finding,
    Project,
    ProjectConnection,
    User,
)
from app.security import hash_password


def seed_demo_data(db: Session) -> None:
    existing = (
        db.query(User)
        .filter(User.email == "vrutik.patel@aiauditstudio.io")
        .first()
    )
    if existing:
        return

    now = datetime.now(timezone.utc)
    demo_user = User(
        id="usr_demo_vrutik",
        full_name="Vrutik Patel",
        email="vrutik.patel@aiauditstudio.io",
        password_hash=hash_password("EnterpriseAudit#2026"),
        role="Owner & Principal Architect",
        organization_name="AI Audit Studio Enterprise",
    )
    db.add(demo_user)
    db.flush()

    p1 = Project(
        id="prj_fintech_core",
        user_id=demo_user.id,
        name="NovaPay Core Platform",
        description="Customer-facing payment portal, settlement API, and ledger database.",
        environment="production",
        health_score=84,
        tags_json=json.dumps(["Next.js", "FastAPI", "PostgreSQL"]),
        last_audit_at=now - timedelta(days=1),
    )
    p2 = Project(
        id="prj_cloud_console",
        user_id=demo_user.id,
        name="Stratos Cloud Console",
        description="Multi-tenant infrastructure control plane and billing microservice.",
        environment="staging",
        health_score=76,
        tags_json=json.dumps(["React", "Go", "OpenAPI"]),
        last_audit_at=now - timedelta(days=2),
    )
    p3 = Project(
        id="prj_medvault_api",
        user_id=demo_user.id,
        name="MedVault FHIR Gateway",
        description="HIPAA-aligned clinical data exchange API and patient portal.",
        environment="production",
        health_score=91,
        tags_json=json.dumps(["TypeScript", "Python", "FHIR"]),
        last_audit_at=now - timedelta(days=4),
    )
    db.add_all([p1, p2, p3])
    db.flush()

    db.add_all(
        [
            ProjectConnection(
                project_id=p1.id,
                type="website_url",
                label="Production Web App",
                target="https://app.novapay.io",
            ),
            ProjectConnection(
                project_id=p1.id,
                type="github",
                label="Core Monorepo",
                target="novapay-org/novapay-core",
            ),
            ProjectConnection(
                project_id=p1.id,
                type="database",
                label="Ledger Read-Replica",
                target="postgres://audit_ro@ledger-ro.novapay.internal:5432/ledger",
            ),
            ProjectConnection(
                project_id=p2.id,
                type="website_url",
                label="Staging Console",
                target="https://staging.stratoscloud.dev",
            ),
            ProjectConnection(
                project_id=p3.id,
                type="api_openapi",
                label="FHIR R4 Gateway",
                target="https://fhir.medvault.health/openapi.json",
            ),
        ]
    )

    a1 = AuditSession(
        id="AUD-2026-0412",
        user_id=demo_user.id,
        project_id=p1.id,
        project_name=p1.name,
        environment="production",
        status="completed",
        progress=100,
        overall_score=84,
        triggered_by="Vrutik Patel",
        sources_json=json.dumps(["website_url", "github", "database"]),
        timeline_json=json.dumps(
            [
                {"time": "14:05:02", "event": "Audit session initialized", "status": "done"},
                {"time": "14:11:44", "event": "OWASP ZAP & Semgrep security sweep completed", "status": "done"},
                {"time": "14:22:00", "event": "Audit completed - Health Score: 84/100", "status": "done"},
            ]
        ),
        started_at=now - timedelta(days=1, minutes=17),
        completed_at=now - timedelta(days=1),
    )
    a2 = AuditSession(
        id="AUD-2026-0408",
        user_id=demo_user.id,
        project_id=p1.id,
        project_name=p1.name,
        environment="production",
        status="completed",
        progress=100,
        overall_score=78,
        triggered_by="Vrutik Patel",
        sources_json=json.dumps(["website_url", "github"]),
        timeline_json=json.dumps(
            [
                {"time": "09:10:00", "event": "Baseline audit completed - Health Score: 78/100", "status": "done"}
            ]
        ),
        started_at=now - timedelta(days=7, minutes=15),
        completed_at=now - timedelta(days=7),
    )
    a3 = AuditSession(
        id="AUD-2026-0411",
        user_id=demo_user.id,
        project_id=p2.id,
        project_name=p2.name,
        environment="staging",
        status="running",
        progress=67,
        overall_score=None,
        triggered_by="CI/CD Webhook",
        sources_json=json.dumps(["website_url", "github"]),
        timeline_json=json.dumps(
            [
                {"time": "15:10:04", "event": "Audit session queued & worker allocated", "status": "done"},
                {"time": "15:14:05", "event": "Security Audit (OWASP ZAP + Semgrep) running...", "status": "active"},
            ]
        ),
        started_at=now - timedelta(minutes=12),
        completed_at=None,
    )
    db.add_all([a1, a2, a3])
    db.flush()

    db.add_all(
        [
            AuditModuleResult(
                audit_id=a1.id,
                module_id="website",
                name="Website Audit",
                engine="Playwright Crawler",
                status="completed",
                score=91,
                duration_seconds=76,
                tests_passed=138,
                tests_total=142,
                findings_count=1,
                summary="TLS 1.3 enforced; 2 legacy redirect chains detected.",
            ),
            AuditModuleResult(
                audit_id=a1.id,
                module_id="security",
                name="Security Audit",
                engine="OWASP ZAP + Semgrep + OSV",
                status="completed",
                score=74,
                duration_seconds=215,
                tests_passed=112,
                tests_total=118,
                findings_count=2,
                summary="1 Critical IDOR vector and 1 High CSP unsafe-inline gap.",
            ),
            AuditModuleResult(
                audit_id=a1.id,
                module_id="performance",
                name="Performance Audit",
                engine="Lighthouse",
                status="completed",
                score=79,
                duration_seconds=68,
                tests_passed=18,
                tests_total=24,
                findings_count=1,
                summary="LCP 2.6s on /transactions due to unchunked chart bundle.",
            ),
            AuditModuleResult(
                audit_id=a1.id,
                module_id="database",
                name="Database Audit",
                engine="Schema & Query Analyzer",
                status="completed",
                score=80,
                duration_seconds=64,
                tests_passed=22,
                tests_total=25,
                findings_count=1,
                summary="Missing composite index on ledger_entries(account_id, created_at).",
            ),
            AuditModuleResult(
                audit_id=a2.id,
                module_id="website",
                name="Website Audit",
                engine="Playwright Crawler",
                status="completed",
                score=85,
                duration_seconds=72,
                tests_passed=130,
                tests_total=142,
                findings_count=2,
                summary="Baseline crawl completed.",
            ),
            AuditModuleResult(
                audit_id=a2.id,
                module_id="security",
                name="Security Audit",
                engine="OWASP ZAP + Semgrep + OSV",
                status="completed",
                score=68,
                duration_seconds=200,
                tests_passed=105,
                tests_total=118,
                findings_count=3,
                summary="Baseline security scan.",
            ),
            AuditModuleResult(
                audit_id=a3.id,
                module_id="website",
                name="Website Audit",
                engine="Playwright Crawler",
                status="completed",
                score=88,
                duration_seconds=61,
                tests_passed=84,
                tests_total=88,
                findings_count=1,
                summary="All staging endpoints reachable over HTTPS.",
            ),
            AuditModuleResult(
                audit_id=a3.id,
                module_id="security",
                name="Security Audit",
                engine="OWASP ZAP + Semgrep + OSV",
                status="running",
                score=None,
                duration_seconds=140,
                tests_passed=64,
                tests_total=110,
                findings_count=1,
                summary="Active scan in progress on staging API routes.",
            ),
        ]
    )

    db.add_all(
        [
            Finding(
                id="FND-1042",
                user_id=demo_user.id,
                audit_id=a1.id,
                project_id=p1.id,
                project_name=p1.name,
                title="Broken Object Level Authorization (IDOR) on Invoice Download Endpoint",
                severity="critical",
                module_id="security",
                module_name="Security Audit",
                affected_resource="GET /v2/invoices/{invoice_id}/pdf",
                description="Authenticated users from Tenant A can retrieve invoice PDFs belonging to Tenant B when organization_id is omitted from the SQL predicate.",
                evidence="HTTP/1.1 200 OK | GET /v2/invoices/94821/pdf",
                recommendation="Enforce tenant ownership: WHERE id = $1 AND organization_id = $2.",
                status="open",
                cwe="CWE-639",
                cvss=9.1,
            ),
            Finding(
                id="FND-1041",
                user_id=demo_user.id,
                audit_id=a1.id,
                project_id=p1.id,
                project_name=p1.name,
                title="Permissive Content-Security-Policy Allows unsafe-inline Scripts",
                severity="high",
                module_id="security",
                module_name="Security Audit",
                affected_resource="https://app.novapay.io/*",
                description="The CSP header includes 'unsafe-inline' in script-src.",
                evidence="content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline'",
                recommendation="Use cryptographic per-request nonces in Next.js middleware.",
                status="in_progress",
                cwe="CWE-79",
                cvss=7.4,
            ),
            Finding(
                id="FND-1040",
                user_id=demo_user.id,
                audit_id=a1.id,
                project_id=p1.id,
                project_name=p1.name,
                title="Missing Composite Index on ledger_entries(account_id, created_at)",
                severity="high",
                module_id="database",
                module_name="Database Audit",
                affected_resource="public.ledger_entries",
                description="Paginated ledger queries perform sequential scans on 4.2M rows.",
                evidence="EXPLAIN ANALYZE: Seq Scan on ledger_entries (actual time=0.14..592.31)",
                recommendation="CREATE INDEX CONCURRENTLY idx_ledger_account_created ON ledger_entries (account_id, created_at DESC);",
                status="acknowledged",
            ),
        ]
    )

    db.add(
        AuditReport(
            id="RPT-2026-091",
            user_id=demo_user.id,
            project_id=p1.id,
            audit_id=a1.id,
            project_name=p1.name,
            name="NovaPay Core - Q4 Complete Enterprise Audit",
            report_type="complete_enterprise",
            file_status="ready",
            page_count=42,
            file_size="4.8 MB",
            overall_score=84,
            critical_count=1,
            high_count=2,
        )
    )

    db.add(
        ActivityLog(
            user_id=demo_user.id,
            actor="Vrutik Patel",
            action="Completed enterprise audit",
            target="NovaPay Core Platform (AUD-2026-0412)",
            type="audit",
        )
    )

    db.commit()
