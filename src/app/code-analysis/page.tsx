"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Code2, Cpu, FileArchive, Layers, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AUDIT_MODULES } from "@/constants/modules";
import { useAppStore } from "@/features/store/app-store";

export default function CodeAnalysisPage() {
  const { audits, findings } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const codeAudits = audits.filter(
    (a) =>
      a.sources.includes("zip_upload") ||
      a.sources.includes("github") ||
      a.modules.some((m) => m.moduleId === "code_quality")
  );
  const codeFindings = findings.filter((f) => f.moduleId === "code_quality");

  const codeScores = audits
    .flatMap((a) => a.modules)
    .filter((m) => m.moduleId === "code_quality" && m.score !== null)
    .map((m) => m.score as number);
  const avgCodeScore =
    codeScores.length > 0
      ? Math.round(codeScores.reduce((a, b) => a + b, 0) / codeScores.length)
      : 0;

  const latestCompleted = audits.find((a) => a.status === "completed");

  const filteredModules = AUDIT_MODULES.filter((m) =>
    selectedCategory === "all" ? true : m.category === selectedCategory
  );

  return (
    <AppShell
      title="Code Analysis & Audit Modules"
      description="Live static code & ZIP archive findings, maintainability scores, and 12-engine capabilities."
      actions={
        <Link href="/audits/new">
          <Button variant="accent" size="sm">
            <UploadCloud className="h-3.5 w-3.5" />
            Upload ZIP / Scan Code
          </Button>
        </Link>
      }
    >
      {/* Live Code Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/[0.08] rounded-2xl overflow-hidden border border-white/[0.08]">
        <div className="bg-[#0C0D12] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A1A1AA]">Code & ZIP Audits</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {codeAudits.length}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              GitHub + ZIP Archives
            </div>
          </div>
          <FileArchive className="h-7 w-7 text-[#3B82F6]" />
        </div>

        <div className="bg-[#0C0D12] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A1A1AA]">Code Quality Score</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {avgCodeScore > 0 ? `${avgCodeScore}/100` : "—"}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              {codeFindings.length} code issue(s) tracked
            </div>
          </div>
          <Code2 className="h-7 w-7 text-[#10B981]" />
        </div>

        <div className="bg-[#0C0D12] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#A1A1AA]">Audit Engines</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {AUDIT_MODULES.length}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              Live HTTP + Static AST
            </div>
          </div>
          <Cpu className="h-7 w-7 text-[#06B6D4]" />
        </div>
      </div>

      {/* Live Code Quality Findings (if any) */}
      {codeFindings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Code Quality & Static Findings ({codeFindings.length})
            </CardTitle>
            <CardDescription>
              Detected from uploaded ZIP archives and code scans
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {codeFindings.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-white/[0.06] bg-[#08090D] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant={f.severity === "high" ? "warning" : "primary"}
                    className="uppercase"
                  >
                    {f.severity}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {f.affectedResource}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#FAFAFA]">
                  {f.title}
                </div>
                <p className="text-xs text-[#10B981]">
                  Fix: {f.recommendation}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: "All 12 Modules" },
          { id: "web", label: "Web & UX" },
          { id: "security", label: "Security" },
          { id: "code", label: "Code Quality" },
          { id: "infra", label: "API & Database" },
          { id: "ai", label: "AI Analysis" },
        ].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? "bg-[#FAFAFA] text-[#050507]"
                : "bg-[#0C0D12] text-[#A1A1AA] border border-white/[0.08] hover:text-[#FAFAFA]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredModules.map((mod) => {
          const result = latestCompleted?.modules.find(
            (r) => r.moduleId === mod.id
          );
          return (
            <Card key={mod.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{mod.name}</CardTitle>
                    <CardDescription className="mt-1 font-mono text-[11px] text-[#3B82F6]">
                      {mod.engine}
                    </CardDescription>
                  </div>
                  <Badge variant="success">
                    {result?.score !== null && result?.score !== undefined
                      ? `${result.score}/100`
                      : "Ready"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {mod.description}
                </p>
                {result && (
                  <div className="rounded-xl border border-white/[0.06] bg-[#08090D] p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-[#FAFAFA] font-medium">
                      <Layers className="h-3.5 w-3.5 text-[#3B82F6]" />
                      Latest Run ({latestCompleted?.projectName})
                    </div>
                    <p className="text-[#A1A1AA]">{result.summary}</p>
                    <div className="pt-1 text-[11px] text-[#71717A]">
                      Checks passed: {result.testsPassed}/{result.testsTotal} •
                      Findings: {result.findingsCount}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
