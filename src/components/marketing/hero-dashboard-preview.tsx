"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Database, Globe, Lock, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type TargetKey = "web" | "api" | "db";

const TARGET_DATA: Record<
  TargetKey,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    target: string;
    auditId: string;
    score: number;
    duration: string;
    critical: number;
    high: number;
    trace: string;
    modules: { name: string; engine: string; score: number; status: "pass" | "warn" }[];
  }
> = {
  web: {
    label: "Web App",
    icon: Globe,
    target: "https://app.novapay.io",
    auditId: "AUD-2026-0412",
    score: 84,
    duration: "16m 58s",
    critical: 1,
    high: 2,
    trace: "GET /v2/invoices/94821/pdf -> 200 OK (CWE-639 IDOR verified)",
    modules: [
      { name: "Security Sweep", engine: "OWASP ZAP + Semgrep", score: 74, status: "warn" },
      { name: "Performance", engine: "Lighthouse 12", score: 79, status: "warn" },
      { name: "Accessibility", engine: "axe-core WCAG 2.2", score: 94, status: "pass" },
      { name: "Functional E2E", engine: "Playwright", score: 92, status: "pass" },
    ],
  },
  api: {
    label: "OpenAPI 3.1",
    icon: Lock,
    target: "https://fhir.medvault.health/openapi.json",
    auditId: "AUD-2026-0409",
    score: 91,
    duration: "11m 14s",
    critical: 0,
    high: 0,
    trace: "95/97 OpenAPI R4 endpoints passed schema & OAuth2 scope fuzzing",
    modules: [
      { name: "Contract Fuzzing", engine: "OpenAPI Validator", score: 92, status: "pass" },
      { name: "Auth Boundaries", engine: "OWASP API Top 10", score: 94, status: "pass" },
      { name: "Code Quality", engine: "Semgrep AST", score: 90, status: "pass" },
      { name: "AI Synthesis", engine: "Hybrid LLM", score: 91, status: "pass" },
    ],
  },
  db: {
    label: "PostgreSQL",
    icon: Database,
    target: "postgres://audit_ro@ledger-ro.internal:5432/ledger",
    auditId: "AUD-2026-0415",
    score: 86,
    duration: "04m 42s",
    critical: 0,
    high: 1,
    trace: "EXPLAIN ANALYZE: Seq Scan on ledger_entries (4.2M rows, 592ms)",
    modules: [
      { name: "Index Coverage", engine: "Schema Analyzer", score: 80, status: "warn" },
      { name: "RLS Isolation", engine: "Policy Verifier", score: 96, status: "pass" },
      { name: "Connection Pool", engine: "Telemetry Probe", score: 88, status: "pass" },
      { name: "Query Hygiene", engine: "N+1 Detector", score: 84, status: "pass" },
    ],
  },
};

export function HeroDashboardPreview() {
  const [activeKey, setActiveKey] = useState<TargetKey>("web");
  const current = TARGET_DATA[activeKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative"
    >
      {/* Subtle architectural frame */}
      <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-[#0D121F] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Top Interactive Target Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#090D16] px-3.5 py-2.5">
          <div className="flex items-center gap-1">
            {(Object.keys(TARGET_DATA) as TargetKey[]).map((key) => {
              const item = TARGET_DATA[key];
              const Icon = item.icon;
              const active = key === activeKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveKey(key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#19223A] text-[#F8FAFC] border border-white/10"
                      : "text-[#64748B] hover:text-[#94A3B8]"
                  }`}
                >
                  <Icon className="h-3 w-3 text-[#06B6D4]" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] text-[#64748B]">
            {current.auditId} • {current.duration}
          </span>
        </div>

        {/* Target URI + Score Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-4 py-3.5">
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
              Audited Target
            </div>
            <div className="mt-0.5 truncate font-mono text-xs text-[#F8FAFC]">
              {current.target}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                Score
              </div>
              <div className="text-xl font-semibold text-[#F8FAFC] tabular-nums">
                {current.score}
                <span className="text-xs text-[#64748B]">/100</span>
              </div>
            </div>
            <div className="h-9 w-px bg-white/[0.08]" />
            <div className="flex flex-col gap-1 text-[10px] font-mono tabular-nums">
              <span className="text-[#EF4444]">CRIT: {current.critical}</span>
              <span className="text-[#F59E0B]">HIGH: {current.high}</span>
            </div>
          </div>
        </div>

        {/* Engine Rows */}
        <div className="divide-y divide-white/[0.06]">
          {current.modules.map((mod) => (
            <div
              key={mod.name}
              className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2
                  className={`h-3.5 w-3.5 shrink-0 ${
                    mod.status === "pass"
                      ? "text-[#10B981]"
                      : "text-[#F59E0B]"
                  }`}
                />
                <span className="font-medium text-[#F8FAFC] truncate">
                  {mod.name}
                </span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#64748B]">
                  {mod.engine}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-16 h-1.5 rounded-full bg-[#19223A] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${mod.score}%`,
                      backgroundColor:
                        mod.status === "pass" ? "#10B981" : "#F59E0B",
                    }}
                  />
                </div>
                <span className="w-9 text-right font-mono text-[11px] font-semibold text-[#F8FAFC] tabular-nums">
                  {mod.score}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Live Evidence Trace Footer */}
        <div className="border-t border-white/[0.08] bg-[#090D16] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-[#06B6D4]" />
            <code className="truncate font-mono text-[11px] text-[#94A3B8]">
              {current.trace}
            </code>
          </div>
          <Badge variant="success" className="shrink-0">
            Evidence Verified
          </Badge>
        </div>
      </div>
    </motion.div>
  );
}
