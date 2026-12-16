import io
import uuid
import zipfile
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_full_audit_lifecycle_and_pdf_and_deletions(client: TestClient):
    # 1. Health check
    h = client.get("/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    # 2. Register a new user
    email = f"qa_{uuid.uuid4().hex[:8]}@aiauditstudio.io"
    pwd = "StrongQaPassword#2026"
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "QA Tester", "email": email, "password": pwd},
    )
    assert reg.status_code == 201
    token = reg.json()["accessToken"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Duplicate email rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={"full_name": "QA Tester", "email": email, "password": pwd},
    )
    assert dup.status_code == 409

    # 4. Fake / wrong login rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "FakePassword123!"},
    )
    assert bad_login.status_code == 401

    # 5. Create project folder
    prj = client.post(
        "/api/v1/projects",
        json={
            "name": "Localhost Self-Audit Target",
            "description": "Automated QA audit against local Next.js server",
            "environment": "production",
            "tags": ["Next.js", "FastAPI"],
            "primary_source_type": "website_url",
            "primary_target": "http://127.0.0.1:3000",
        },
        headers=headers,
    )
    assert prj.status_code == 201
    project_id = prj.json()["id"]

    # 6. Run real automated audit (including security, rate-limit, perf, seo, a11y, ai_analysis)
    audit_res = client.post(
        "/api/v1/audits",
        json={
            "project_id": project_id,
            "environment": "production",
            "sources": ["website_url"],
            "module_ids": ["website", "security", "performance", "seo", "accessibility", "ai_analysis"],
            "target_url": "https://example.com",
        },
        headers=headers,
    )
    assert audit_res.status_code == 201
    audit_data = audit_res.json()
    audit_id = audit_data["id"]
    assert audit_data["status"] == "completed"
    assert audit_data["overallScore"] is not None

    # 7. Verify workspace has auto-generated PDF report
    ws = client.get("/api/v1/workspace", headers=headers).json()
    assert len(ws["reports"]) >= 1
    report_id = ws["reports"][0]["id"]

    # 8. Download real PDF and verify %PDF- header
    pdf_resp = client.get(f"/api/v1/reports/{report_id}/download", headers=headers)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF-")

    # 9. Export JSON telemetry bundle
    exp = client.get(f"/api/v1/audits/{audit_id}/export", headers=headers)
    assert exp.status_code == 200
    assert exp.json()["audit"]["id"] == audit_id

    # 10. Delete individual audit from DB
    del_audit = client.delete(f"/api/v1/audits/{audit_id}", headers=headers)
    assert del_audit.status_code == 200
    ws_after_audit_del = client.get("/api/v1/workspace", headers=headers).json()
    assert len(ws_after_audit_del["audits"]) == 0
    assert len(ws_after_audit_del["findings"]) == 0

    # 11. Delete project folder from DB
    del_prj = client.delete(f"/api/v1/projects/{project_id}", headers=headers)
    assert del_prj.status_code == 200

    # 12. Wrong password on account deletion is rejected
    bad_del = client.request(
        "DELETE",
        "/api/v1/account",
        json={"password": "WrongPassword", "confirm_permanent_deletion": True},
        headers=headers,
    )
    assert bad_del.status_code == 403

    # 13. Valid password deletes user & revokes session
    good_del = client.request(
        "DELETE",
        "/api/v1/account",
        json={"password": pwd, "confirm_permanent_deletion": True},
        headers=headers,
    )
    assert good_del.status_code == 200
    assert good_del.json()["deleted"] is True

    after_del = client.get("/api/v1/workspace", headers=headers)
    assert after_del.status_code == 401


def test_zip_upload_audit_and_pdf(client: TestClient):
    email = f"zip_{uuid.uuid4().hex[:8]}@aiauditstudio.io"
    pwd = "ZipQaPassword#2026"
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Zip Tester", "email": email, "password": pwd},
    )
    assert reg.status_code == 201
    headers = {"Authorization": f"Bearer {reg.json()['accessToken']}"}

    prj = client.post(
        "/api/v1/projects",
        json={"name": "ZIP Source App", "environment": "staging"},
        headers=headers,
    )
    assert prj.status_code == 201
    pid = prj.json()["id"]

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr(".env", "DB_PASS=supersecret123\n")
        zf.writestr("src/app.py", "def run(x):\n    return eval(x)\n")
    buf.seek(0)

    up = client.post(
        "/api/v1/audits/upload-zip",
        data={
            "project_id": pid,
            "environment": "staging",
            "module_ids": "security,code_quality,ai_analysis",
        },
        files={"file": ("release-test.zip", buf.getvalue(), "application/zip")},
        headers=headers,
    )
    assert up.status_code == 201, up.text
    assert up.json()["status"] == "completed"

    ws = client.get("/api/v1/workspace", headers=headers).json()
    assert len(ws["findings"]) >= 2
    assert len(ws["reports"]) == 1
    rid = ws["reports"][0]["id"]

    # Delete individual report from DB
    del_rpt = client.delete(f"/api/v1/reports/{rid}", headers=headers)
    assert del_rpt.status_code == 200 and del_rpt.json()["deleted"] is True
    ws_after_rpt = client.get("/api/v1/workspace", headers=headers).json()
    assert len(ws_after_rpt["reports"]) == 0

    # Clean up user
    client.request(
        "DELETE",
        "/api/v1/account",
        json={"password": pwd, "confirm_permanent_deletion": True},
        headers=headers,
    )


def test_ssrf_guard_and_auth_rate_limit(client: TestClient):
    from app.audit_engine import _is_blocked_ssrf_target
    from app.security import _AUTH_RATE_BUCKETS

    assert _is_blocked_ssrf_target("http://169.254.169.254/latest/meta-data/") is not None

    _AUTH_RATE_BUCKETS.clear()
    statuses = []
    for _ in range(22):
        r = client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@example.com", "password": "bad"},
        )
        statuses.append(r.status_code)
    assert 429 in statuses
    _AUTH_RATE_BUCKETS.clear()
