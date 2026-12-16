from fpdf import FPDF

from app.models import AuditReport, AuditSession, Finding


def _ascii(text: str) -> str:
    return (text or "").encode("latin-1", "replace").decode("latin-1")


# Carbon Obsidian Theme matching the AI Audit Studio web platform
BG_PRIMARY = (5, 5, 7)        # #050507
SURFACE = (12, 13, 18)        # #0C0D12
SURFACE_ALT = (19, 21, 29)    # #13151D
BORDER_SUBTLE = (39, 39, 42)  # #27272A
TEXT_PRIMARY = (250, 250, 250)# #FAFAFA
TEXT_SECONDARY = (161, 161, 170) # #A1A1AA
TEXT_MUTED = (113, 113, 122)  # #71717A
ACCENT_BLUE = (59, 130, 246)  # #3B82F6
ACCENT_CYAN = (6, 182, 212)   # #06B6D4
SUCCESS = (16, 185, 129)      # #10B981
WARNING = (245, 158, 11)      # #F59E0B
CRITICAL = (239, 68, 68)      # #EF4444

CONTENT_W = 182  # A4 210mm - 14mm left - 14mm right


class AuditPDF(FPDF):
    def header(self):
        # Full-bleed Carbon Obsidian background on every page
        self.set_fill_color(*BG_PRIMARY)
        self.rect(0, 0, 210, 297, "F")

    def footer(self):
        self.set_y(-12)
        self.set_x(14)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(*TEXT_MUTED)
        self.cell(
            CONTENT_W,
            6,
            _ascii(f"AI Audit Studio  |  Confidential Technical Audit Report  |  Page {self.page_no()}"),
            align="C",
        )


def _severity_rgb(sev: str) -> tuple[int, int, int]:
    s = (sev or "").lower()
    if s == "critical":
        return CRITICAL
    if s == "high":
        return WARNING
    if s == "medium":
        return ACCENT_BLUE
    return SUCCESS


def build_audit_pdf_bytes(
    report: AuditReport,
    audit: AuditSession | None,
    findings: list[Finding],
) -> bytes:
    pdf = AuditPDF()
    pdf.set_margins(14, 14, 14)
    pdf.set_auto_page_break(auto=True, margin=16)
    pdf.add_page()

    # Top Header Card (exact 182mm aligned)
    pdf.set_fill_color(*SURFACE)
    pdf.set_draw_color(*BORDER_SUBTLE)
    pdf.rect(14, 14, CONTENT_W, 30, "DF")
    # Accent left stripe
    pdf.set_fill_color(*ACCENT_BLUE)
    pdf.rect(14, 14, 2, 30, "F")

    pdf.set_xy(20, 18)
    pdf.set_text_color(*ACCENT_CYAN)
    pdf.set_font("Helvetica", "B", 8)
    pdf.cell(CONTENT_W - 8, 4.5, "AI AUDIT STUDIO  //  ENTERPRISE SOFTWARE AUDITING", ln=True)

    pdf.set_x(20)
    pdf.set_text_color(*TEXT_PRIMARY)
    pdf.set_font("Helvetica", "B", 15)
    pdf.cell(CONTENT_W - 8, 8, _ascii(report.name[:68]), ln=True)

    gen_dt = (
        report.generated_at.astimezone().strftime("%b %d, %Y at %I:%M %p")
        if report.generated_at
        else ""
    )
    pdf.set_x(20)
    pdf.set_font("Helvetica", "", 8.5)
    pdf.set_text_color(*TEXT_SECONDARY)
    pdf.cell(
        CONTENT_W - 8,
        5,
        _ascii(f"Report: {report.id}   |   Audit: {report.audit_id}   |   Generated: {gen_dt}"),
        ln=True,
    )

    # 4-Column Executive KPI Strip (4 * 44mm + 3 * 2mm = 182mm exact)
    y_kpi = 49
    score = report.overall_score
    posture = (
        "STRONG POSTURE"
        if score >= 85 and report.critical_count == 0
        else "ACTION REQUIRED"
        if report.critical_count == 0
        else "CRITICAL RISK"
    )
    boxes = [
        ("HEALTH SCORE", f"{score} / 100", ACCENT_BLUE),
        ("POSTURE", posture, CRITICAL if report.critical_count > 0 else SUCCESS),
        ("CRITICAL BUGS", str(report.critical_count), CRITICAL if report.critical_count > 0 else SUCCESS),
        ("HIGH BUGS", str(report.high_count), WARNING if report.high_count > 0 else TEXT_SECONDARY),
    ]
    box_w = 44
    gap = 2
    for idx, (lbl, val, rgb) in enumerate(boxes):
        bx = 14 + idx * (box_w + gap)
        pdf.set_fill_color(*SURFACE)
        pdf.set_draw_color(*BORDER_SUBTLE)
        pdf.rect(bx, y_kpi, box_w, 17, "DF")
        pdf.set_xy(bx + 3, y_kpi + 2.5)
        pdf.set_font("Helvetica", "B", 7)
        pdf.set_text_color(*TEXT_MUTED)
        pdf.cell(box_w - 6, 4, lbl, ln=True)
        pdf.set_x(bx + 3)
        pdf.set_font("Helvetica", "B", 10)
        pdf.set_text_color(*rgb)
        pdf.cell(box_w - 6, 7, _ascii(val))

    # Section 1: Executive Summary
    pdf.set_xy(14, 72)
    pdf.set_text_color(*TEXT_PRIMARY)
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(CONTENT_W, 7, "1. Executive Summary", ln=True)

    pdf.set_x(14)
    pdf.set_font("Helvetica", "", 9)
    pdf.set_text_color(*TEXT_SECONDARY)
    summary_text = (
        f"Automated security, quality, performance, and reliability audit for "
        f"'{report.project_name}' (Session {report.audit_id}). "
        f"Overall Health Score: {score}/100 with {len(findings)} verified finding(s) "
        f"({report.critical_count} Critical, {report.high_count} High). "
        "Every issue below includes plain-English impact, observed evidence, and exact remediation steps."
    )
    pdf.multi_cell(CONTENT_W, 5, _ascii(summary_text))

    # Section 2: Audit Module Scores Table (44+52+24+24+38 = 182mm exact)
    if audit and audit.modules:
        pdf.ln(4)
        pdf.set_x(14)
        pdf.set_text_color(*TEXT_PRIMARY)
        pdf.set_font("Helvetica", "B", 11)
        pdf.cell(CONTENT_W, 7, "2. Audit Module Scores", ln=True)

        pdf.set_x(14)
        pdf.set_fill_color(*SURFACE_ALT)
        pdf.set_draw_color(*BORDER_SUBTLE)
        pdf.set_text_color(*TEXT_PRIMARY)
        pdf.set_font("Helvetica", "B", 8)
        col_w = [44, 52, 24, 24, 38]
        for w, h_txt in zip(col_w, ["Module", "Engine", "Checks", "Findings", "Score / Status"]):
            pdf.cell(w, 7, h_txt, border=1, fill=True)
        pdf.ln()

        pdf.set_font("Helvetica", "", 8)
        for i, mod in enumerate(audit.modules):
            pdf.set_x(14)
            pdf.set_fill_color(*(SURFACE if i % 2 == 0 else BG_PRIMARY))
            pdf.set_draw_color(*BORDER_SUBTLE)
            pdf.set_text_color(*TEXT_PRIMARY)
            pdf.cell(col_w[0], 6.5, _ascii(mod.name[:24]), border=1, fill=True)
            pdf.set_text_color(*TEXT_SECONDARY)
            pdf.cell(col_w[1], 6.5, _ascii(mod.engine[:28]), border=1, fill=True)
            pdf.cell(col_w[2], 6.5, f"{mod.tests_passed}/{mod.tests_total}", border=1, fill=True, align="C")
            pdf.cell(col_w[3], 6.5, str(mod.findings_count), border=1, fill=True, align="C")
            if mod.score is not None:
                s_rgb = SUCCESS if mod.score >= 85 else ACCENT_BLUE if mod.score >= 70 else WARNING
                pdf.set_text_color(*s_rgb)
                score_txt = f"{mod.score}/100"
            else:
                pdf.set_text_color(*TEXT_MUTED)
                score_txt = mod.status
            pdf.set_font("Helvetica", "B", 8)
            pdf.cell(col_w[4], 6.5, _ascii(score_txt), border=1, fill=True, align="C")
            pdf.set_font("Helvetica", "", 8)
            pdf.ln()

    # Section 3: Critical & Bug Findings Table (22+22+54+42+42 = 182mm exact)
    pdf.ln(5)
    pdf.set_x(14)
    pdf.set_text_color(*TEXT_PRIMARY)
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(CONTENT_W, 7, f"3. Critical & Bug Findings Table ({len(findings)} Total)", ln=True)

    if not findings:
        pdf.set_x(14)
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(*SUCCESS)
        pdf.cell(CONTENT_W, 6, "No critical, high, or medium bugs were detected in this audit run.", ln=True)
    else:
        sev_order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
        ordered = sorted(findings, key=lambda x: sev_order.get(x.severity.lower(), 5))

        pdf.set_x(14)
        pdf.set_fill_color(*SURFACE_ALT)
        pdf.set_draw_color(*BORDER_SUBTLE)
        pdf.set_text_color(*TEXT_PRIMARY)
        pdf.set_font("Helvetica", "B", 8)
        f_cols = [22, 22, 54, 42, 42]
        for w, h_txt in zip(f_cols, ["Severity", "ID", "Bug / Issue", "Target", "Action Required"]):
            pdf.cell(w, 7, h_txt, border=1, fill=True)
        pdf.ln()

        for i, f in enumerate(ordered):
            pdf.set_x(14)
            rgb = _severity_rgb(f.severity)
            pdf.set_fill_color(*(SURFACE if i % 2 == 0 else BG_PRIMARY))
            pdf.set_draw_color(*BORDER_SUBTLE)

            pdf.set_text_color(*rgb)
            pdf.set_font("Helvetica", "B", 8)
            pdf.cell(f_cols[0], 6.5, _ascii(f.severity.upper()), border=1, fill=True, align="C")

            pdf.set_text_color(*ACCENT_CYAN)
            pdf.set_font("Helvetica", "", 8)
            pdf.cell(f_cols[1], 6.5, _ascii(f.id[:12]), border=1, fill=True)

            pdf.set_text_color(*TEXT_PRIMARY)
            pdf.cell(f_cols[2], 6.5, _ascii(f.title[:30]), border=1, fill=True)

            pdf.set_text_color(*TEXT_SECONDARY)
            pdf.cell(f_cols[3], 6.5, _ascii(f.affected_resource[:23]), border=1, fill=True)

            pdf.set_text_color(*SUCCESS)
            pdf.cell(f_cols[4], 6.5, _ascii(f.recommendation[:23]), border=1, fill=True)
            pdf.ln()

        # Section 4: Detailed Findings & Remediation Guide
        pdf.ln(6)
        pdf.set_x(14)
        pdf.set_text_color(*TEXT_PRIMARY)
        pdf.set_font("Helvetica", "B", 11)
        pdf.cell(CONTENT_W, 7, "4. Detailed Findings & Remediation Guide", ln=True)

        for f in ordered:
            pdf.ln(3)
            pdf.set_x(14)
            rgb = _severity_rgb(f.severity)
            pdf.set_fill_color(*SURFACE_ALT)
            pdf.set_draw_color(*BORDER_SUBTLE)
            pdf.set_font("Helvetica", "B", 9.5)
            pdf.set_text_color(*rgb)
            cwe_str = f"  [{f.cwe}]" if f.cwe else ""
            cvss_str = f"  (CVSS {f.cvss})" if f.cvss else ""
            pdf.multi_cell(
                CONTENT_W,
                6,
                _ascii(f"[{f.severity.upper()}] {f.id}: {f.title}{cwe_str}{cvss_str}"),
                border=1,
                fill=True,
            )

            for label, val, is_mono, is_fix in [
                ("Affected Target:", f.affected_resource, True, False),
                ("What's Wrong:", f.description, False, False),
                ("Test Evidence:", f.evidence, True, False),
                ("How to Fix:", f.recommendation, False, True),
            ]:
                pdf.set_x(14)
                pdf.set_text_color(*(SUCCESS if is_fix else TEXT_MUTED))
                pdf.set_font("Helvetica", "B", 8)
                pdf.cell(CONTENT_W, 4.5, label, ln=True)
                pdf.set_x(14)
                pdf.set_text_color(*(SUCCESS if is_fix else TEXT_SECONDARY))
                pdf.set_font("Courier" if is_mono else "Helvetica", "", 8 if is_mono else 8.5)
                pdf.multi_cell(CONTENT_W, 4.8, _ascii(val))

    # Section 5: Prioritized Remediation Roadmap & Testing Scope
    pdf.ln(6)
    pdf.set_x(14)
    pdf.set_text_color(*TEXT_PRIMARY)
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(CONTENT_W, 7, "5. Prioritized Remediation Roadmap & Testing Scope", ln=True)
    pdf.set_font("Helvetica", "", 8.5)
    pdf.set_text_color(*TEXT_SECONDARY)
    roadmap_lines = [
        "- Priority 1 (Immediate): Resolve all CRITICAL findings (auth bypass, exposed .env/secrets, unencrypted HTTP).",
        "- Priority 2 (48 Hours): Enforce rate limiting (HTTP 429), strict CORS allowlists, and CSP/security headers.",
        "- Priority 3 (Next Sprint): Optimize TTFB latency, response compression, SEO metadata, and WCAG accessibility.",
        "- Methodology: Safe, non-destructive HTTP/TLS, header, burst rate-limit, and static archive inspection.",
    ]
    for line in roadmap_lines:
        pdf.set_x(14)
        pdf.multi_cell(CONTENT_W, 5, _ascii(line))

    return bytes(pdf.output())
