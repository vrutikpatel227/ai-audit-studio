"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const REPORT_EXCERPTS = [
  {
    id: "exec",
    section: "02 // Executive Summary",
    title: "Overall Production Posture",
    badge: "Score: 84/100 (Grade B+)",
    badgeVariant: "success" as const,
    body: "Across 12 independent audit engines, NovaPay Core demonstrated strong TLS 1.3 transport hygiene, WCAG 2.2 AA accessibility compliance (82/100), and 97.2% E2E functional pass rate. One critical cross-tenant authorization gap (FND-1042) requires immediate remediation prior to Q1 release.",
    metrics: [
      { label: "Total Checks", value: "741" },
      { label: "Passed", value: "718" },
      { label: "Remediation Sprints", value: "2" },
    ],
  },
  {
    id: "sec",
    section: "07 // Security Findings",
    title: "FND-1042: Broken Object Level Authorization (CWE-639)",
    badge: "CVSS 9.1 Critical",
    badgeVariant: "critical" as const,
    body: "Authenticated sessions from Tenant A successfully retrieved Tenant B invoice PDFs via GET /v2/invoices/{id}/pdf when organization_id ownership was omitted from the SQL predicate.",
    metrics: [
      { label: "Engine", value: "OWASP ZAP" },
      { label: "CWE", value: "CWE-639" },
      { label: "Status", value: "Reproducible" },
    ],
  },
  {
    id: "roadmap",
    section: "18 // Remediation Roadmap",
    title: "Prioritized Engineering Action Plan",
    badge: "AI Synthesized",
    badgeVariant: "primary" as const,
    body: "Priority 1 (Immediate): Enforce organization_id tenant scoping in InvoiceRepository.getById(). Priority 2 (48h): Replace CSP 'unsafe-inline' with per-request nonces. Priority 3 (Sprint): Add concurrent composite index on ledger_entries(account_id, created_at DESC).",
    metrics: [
      { label: "P1 Effort", value: "2 hrs" },
      { label: "P2 Effort", value: "4 hrs" },
      { label: "Score Gain", value: "+11 pts" },
    ],
  },
];

export function PdfReportPreview() {
  const [selected, setSelected] = useState(0);
  const active = REPORT_EXCERPTS[selected];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
          04 // Deliverable Spec
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
          Board-Ready & Engineering-Grade Technical PDF Reports
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          Every completed audit compiles verified test outputs, HTTP/AST
          evidence, CVSS severity scoring, and an AI-synthesized remediation
          roadmap into a structured 20-section PDF report.
        </p>
        <ul className="space-y-2.5 pt-2 text-xs text-[#94A3B8]">
          {[
            "Executive, Technical & Complete Enterprise editions",
            "Traceable findings with exact endpoints, CWE IDs & code paths",
            "Reproducible evidence payloads & concrete patch recommendations",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Split-Pane Document Inspector */}
      <div className="lg:col-span-7 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0D121F]">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#090D16] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#3B82F6]" />
            <span className="font-mono text-xs text-[#F8FAFC]">
              NovaPay_Core_Enterprise_Audit.pdf
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#64748B]">
            42 Pages • 4.8 MB
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Left Outline Rail */}
          <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-white/[0.08] bg-[#090D16]/60 p-3 space-y-1">
            <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              Inspect Sections
            </div>
            {REPORT_EXCERPTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(idx)}
                className={`w-full rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  selected === idx
                    ? "bg-[#19223A] text-[#F8FAFC] border border-white/10"
                    : "text-[#94A3B8] hover:bg-white/[0.03]"
                }`}
              >
                <div className="font-mono text-[10px] text-[#06B6D4]">
                  {item.section}
                </div>
                <div className="mt-0.5 truncate text-xs font-medium">
                  {item.title}
                </div>
              </button>
            ))}
          </div>

          {/* Right Page Excerpt */}
          <div className="sm:col-span-7 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[#64748B]">
                {active.section}
              </span>
              <Badge variant={active.badgeVariant}>{active.badge}</Badge>
            </div>

            <h3 className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
              {active.id === "sec" && (
                <AlertCircle className="h-4 w-4 text-[#EF4444] shrink-0" />
              )}
              {active.title}
            </h3>

            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {active.body}
            </p>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.08]">
              {active.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/[0.06] bg-[#090D16] p-2.5"
                >
                  <div className="text-[10px] text-[#64748B]">{m.label}</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-[#F8FAFC]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Cryptographically signed & access-controlled PDF export
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
