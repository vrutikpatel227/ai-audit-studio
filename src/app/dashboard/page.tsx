"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  FolderKanban,
  Play,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import {
  PostureRadarChart,
  SeverityDonutChart,
} from "@/components/charts/overview-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/features/store/app-store";
import { formatDate, getScoreBadgeVariant } from "@/lib/utils";

export default function DashboardPage() {
  const { projects, audits, findings, reports } = useAppStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");

  const activeProject =
    selectedProjectId === "all"
      ? null
      : projects.find((p) => p.id === selectedProjectId) ?? null;

  const scopedAudits = activeProject
    ? audits.filter((a) => a.projectId === activeProject.id)
    : audits;
  const scopedFindings = activeProject
    ? findings.filter((f) => f.projectId === activeProject.id)
    : findings;
  const scopedReports = activeProject
    ? reports.filter((r) => r.projectId === activeProject.id)
    : reports;

  const openFindings = scopedFindings.filter((f) => f.status !== "resolved");
  const criticalCount = openFindings.filter(
    (f) => f.severity === "critical"
  ).length;
  const highCount = openFindings.filter((f) => f.severity === "high").length;
  const completedAudits = scopedAudits.filter(
    (a) => a.status === "completed"
  ).length;

  const healthScore = activeProject
    ? activeProject.healthScore
    : projects.length > 0
    ? Math.round(
        projects.reduce((acc, p) => acc + (p.healthScore || 80), 0) /
          projects.length
      )
    : 0;

  const gaugeRadius = 38;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (healthScore / 100) * gaugeCircumference;

  return (
    <AppShell
      title={
        activeProject ? `${activeProject.name} — Overview` : "Projects Overview"
      }
      description={
        activeProject
          ? `${activeProject.description} (${activeProject.environment})`
          : "Select a project below to inspect its exact health score, audits, bugs, and reports."
      }
      actions={
        <>
          {activeProject && (
            <Link href={`/projects/${activeProject.id}`}>
              <Button variant="secondary" size="sm">
                Full Project Page
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
          <Link
            href={
              activeProject
                ? `/audits/new?projectId=${activeProject.id}`
                : "/audits/new"
            }
          >
            <Button variant="accent" size="sm">
              <Plus className="h-3.5 w-3.5" />
              New Audit
            </Button>
          </Link>
        </>
      }
    >
      {/* Interactive Project Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedProjectId("all")}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            selectedProjectId === "all"
              ? "bg-[#FAFAFA] text-[#050507]"
              : "bg-[#0C0D12] text-[#A1A1AA] border border-white/[0.08] hover:text-[#FAFAFA]"
          }`}
        >
          <FolderKanban className="h-3.5 w-3.5" />
          All Projects ({projects.length})
        </button>

        {projects.map((p) => {
          const active = selectedProjectId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProjectId(p.id)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#3B82F6] text-white"
                  : "bg-[#0C0D12] text-[#A1A1AA] border border-white/[0.08] hover:text-[#FAFAFA]"
              }`}
            >
              <span>{p.name}</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.2 rounded-full ${
                  active ? "bg-black/25 text-white" : "bg-[#13151D] text-[#A1A1AA]"
                }`}
              >
                {p.healthScore > 0 ? `${p.healthScore}` : "—"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scoped Executive Posture Gauge + KPI Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-white/[0.08] rounded-2xl overflow-hidden border border-white/[0.08]">
        <div className="lg:col-span-3 bg-[#0C0D12] p-5 flex items-center gap-4">
          <div className="relative h-24 w-24 shrink-0">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={gaugeRadius}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r={gaugeRadius}
                stroke={
                  healthScore >= 85
                    ? "#10B981"
                    : healthScore >= 65
                    ? "#3B82F6"
                    : "#EF4444"
                }
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={gaugeCircumference}
                strokeDashoffset={gaugeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-semibold text-[#FAFAFA] tabular-nums">
                {healthScore}
              </span>
              <span className="font-mono text-[9px] text-[#71717A]">/ 100</span>
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#3B82F6]">
              {activeProject ? "Project Score" : "Workspace Avg"}
            </div>
            <div className="mt-1 truncate text-sm font-semibold text-[#FAFAFA]">
              {activeProject ? activeProject.name : `${projects.length} Projects`}
            </div>
            <div className="mt-0.5 text-xs text-[#A1A1AA]">
              {criticalCount > 0
                ? `${criticalCount} critical fix needed`
                : "No critical blockers"}
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.08]">
          <div className="bg-[#0C0D12] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
              <span>Audits Run</span>
              <Activity className="h-3.5 w-3.5 text-[#3B82F6]" />
            </div>
            <div className="mt-3 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {scopedAudits.length}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              {completedAudits} completed
            </div>
          </div>

          <div className="bg-[#0C0D12] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
              <span>Critical Bugs</span>
              <ShieldAlert
                className={`h-3.5 w-3.5 ${
                  criticalCount > 0 ? "text-[#EF4444]" : "text-[#10B981]"
                }`}
              />
            </div>
            <div className="mt-3 text-2xl font-semibold text-[#EF4444] tabular-nums">
              {criticalCount}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              {highCount} high priority
            </div>
          </div>

          <div className="bg-[#0C0D12] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
              <span>Open Issues</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#F59E0B]" />
            </div>
            <div className="mt-3 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {openFindings.length}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              Across {scopedFindings.length} total
            </div>
          </div>

          <div className="bg-[#0C0D12] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
              <span>PDF Reports</span>
              <FileText className="h-3.5 w-3.5 text-[#10B981]" />
            </div>
            <div className="mt-3 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
              {scopedReports.length}
            </div>
            <div className="mt-1 text-[11px] text-[#71717A]">
              Ready to download
            </div>
          </div>
        </div>
      </div>

      {/* Per-Project Breakdown Table (Always visible when viewing All Projects) */}
      {!activeProject && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Project-by-Project Audit Breakdown</CardTitle>
              <CardDescription>
                Click any project row to filter this Overview, or open its
                dedicated Project Overview page
              </CardDescription>
            </div>
            <Link href="/projects">
              <Button variant="secondary" size="sm">
                Manage Projects
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#08090D] text-[11px] uppercase tracking-wider text-[#71717A]">
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Environment</th>
                  <th className="py-3 px-4">Health Score</th>
                  <th className="py-3 px-4">Critical / High</th>
                  <th className="py-3 px-4">Audits</th>
                  <th className="py-3 px-4">Last Audited</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {projects.map((p) => {
                  const pFindings = findings.filter(
                    (f) => f.projectId === p.id && f.status !== "resolved"
                  );
                  const pCrit = pFindings.filter(
                    (f) => f.severity === "critical"
                  ).length;
                  const pHigh = pFindings.filter(
                    (f) => f.severity === "high"
                  ).length;
                  const pAudits = audits.filter(
                    (a) => a.projectId === p.id
                  ).length;

                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProjectId(p.id)}
                      className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#FAFAFA]">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-[#71717A] truncate max-w-xs">
                          {p.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="default" className="capitalize">
                          {p.environment}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            p.healthScore > 0
                              ? getScoreBadgeVariant(p.healthScore)
                              : "default"
                          }
                        >
                          {p.healthScore > 0 ? `${p.healthScore}/100` : "Pending"}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums">
                        <span className="text-[#EF4444]">{pCrit} Crit</span>
                        <span className="text-[#71717A]"> / </span>
                        <span className="text-[#F59E0B]">{pHigh} High</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#FAFAFA] tabular-nums">
                        {pAudits}
                      </td>
                      <td className="py-3.5 px-4 text-[#A1A1AA]">
                        {formatDate(p.lastAuditAt)}
                      </td>
                      <td
                        className="py-3.5 px-4 text-right space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link href={`/projects/${p.id}`}>
                          <Button variant="secondary" size="sm">
                            Overview
                          </Button>
                        </Link>
                        <Link href={`/audits/new?projectId=${p.id}`}>
                          <Button variant="accent" size="sm">
                            <Play className="h-3 w-3" />
                            Audit
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Scoped Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {activeProject
                ? `${activeProject.name} — Module Posture`
                : "Workspace Module Posture"}
            </CardTitle>
            <CardDescription>
              6-axis breakdown across Security, Performance, Website, SEO,
              Accessibility & API
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PostureRadarChart audits={scopedAudits} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {activeProject
                ? `${activeProject.name} — Findings Severity`
                : "Findings Severity Distribution"}
            </CardTitle>
            <CardDescription>
              Breakdown of Critical, High, Medium & Low issues
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <SeverityDonutChart findings={scopedFindings} />
            </div>
            <div className="space-y-2 text-xs min-w-[140px]">
              {[
                {
                  label: "Critical",
                  color: "#EF4444",
                  count: scopedFindings.filter((f) => f.severity === "critical")
                    .length,
                },
                {
                  label: "High",
                  color: "#F59E0B",
                  count: scopedFindings.filter((f) => f.severity === "high")
                    .length,
                },
                {
                  label: "Medium",
                  color: "#3B82F6",
                  count: scopedFindings.filter((f) => f.severity === "medium")
                    .length,
                },
                {
                  label: "Low",
                  color: "#10B981",
                  count: scopedFindings.filter((f) => f.severity === "low")
                    .length,
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="flex items-center gap-2 text-[#A1A1AA]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                  </span>
                  <span className="font-mono font-semibold text-[#FAFAFA] tabular-nums">
                    {s.count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scoped Audits & Findings */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Audits ({scopedAudits.length})</CardTitle>
              <CardDescription>
                {activeProject
                  ? `Audit history for ${activeProject.name}`
                  : "Latest runs across projects"}
              </CardDescription>
            </div>
            <Link
              href="/audits"
              className="text-xs font-medium text-[#3B82F6] hover:underline inline-flex items-center gap-1"
            >
              All Audits <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {scopedAudits.length === 0 ? (
              <p className="text-xs text-[#71717A] py-4">
                No audits have been run for this project yet.
              </p>
            ) : (
              scopedAudits.slice(0, 4).map((audit) => (
                <Link
                  key={audit.id}
                  href={`/audits/${audit.id}`}
                  className="block rounded-xl border border-white/[0.06] bg-[#08090D] p-3 hover:border-white/[0.15] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#FAFAFA]">
                        {audit.projectName}
                      </div>
                      <div className="font-mono text-[11px] text-[#71717A]">
                        {audit.id} • {audit.environment}
                      </div>
                    </div>
                    <Badge
                      variant={
                        audit.status === "completed"
                          ? "success"
                          : audit.status === "running"
                          ? "primary"
                          : "critical"
                      }
                    >
                      {audit.status}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <Progress value={audit.progress} className="flex-1" />
                    <span className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
                      {audit.overallScore !== null
                        ? `${audit.overallScore}/100`
                        : `${audit.progress}%`}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Open Issues ({openFindings.length})</CardTitle>
              <CardDescription>
                {activeProject
                  ? `Issues found in ${activeProject.name}`
                  : "Priority bugs to fix"}
              </CardDescription>
            </div>
            <Link
              href="/findings"
              className="text-xs font-medium text-[#3B82F6] hover:underline inline-flex items-center gap-1"
            >
              Triage Queue <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {openFindings.length === 0 ? (
              <p className="text-xs text-[#10B981] py-4">
                All issues are resolved or none detected.
              </p>
            ) : (
              openFindings.slice(0, 4).map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-white/[0.06] bg-[#08090D] p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        f.severity === "critical"
                          ? "critical"
                          : f.severity === "high"
                          ? "warning"
                          : "primary"
                      }
                      className="uppercase"
                    >
                      {f.severity}
                    </Badge>
                    <span className="font-mono text-[10px] text-[#71717A]">
                      {f.projectName}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#FAFAFA]">
                    {f.title}
                  </div>
                  <div className="text-[11px] text-[#10B981] truncate">
                    Fix: {f.recommendation}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
