"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  FolderKanban,
  Play,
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
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/features/store/app-store";
import { formatDate, getScoreBadgeVariant } from "@/lib/utils";

function ProjectOverviewContent() {
  const params = useParams<{ id: string }>();
  const { projects, audits, findings, reports, downloadReportPdf, backendConnected } =
    useAppStore();

  const project = projects.find((p) => p.id === params.id);

  if (!project) {
    return (
      <AppShell title="Project Not Found">
        <EmptyState
          icon={FolderKanban}
          title="Project not found"
          description="This project does not exist or has been deleted."
          action={
            <Link href="/projects">
              <Button>Back to Projects</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const projectAudits = audits.filter((a) => a.projectId === project.id);
  const projectFindings = findings.filter((f) => f.projectId === project.id);
  const openFindings = projectFindings.filter((f) => f.status !== "resolved");
  const projectReports = reports.filter((r) => r.projectId === project.id);

  return (
    <AppShell
      title={`${project.name} — Project Overview`}
      description={`${project.description} • Environment: ${project.environment}`}
      actions={
        <div className="flex items-center gap-2">
          <Link href="/projects">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Projects
            </Button>
          </Link>
          <Link href={`/audits/new?projectId=${project.id}`}>
            <Button variant="accent" size="sm">
              <Play className="h-3.5 w-3.5" />
              Run Audit
            </Button>
          </Link>
        </div>
      }
    >
      {/* Project KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.08] rounded-2xl overflow-hidden border border-white/[0.08]">
        <div className="bg-[#0C0D12] p-5">
          <div className="text-[11px] text-[#A1A1AA]">Health Score</div>
          <div className="mt-2">
            <Badge
              variant={
                project.healthScore > 0
                  ? getScoreBadgeVariant(project.healthScore)
                  : "default"
              }
            >
              {project.healthScore > 0
                ? `${project.healthScore}/100`
                : "Pending Audit"}
            </Badge>
          </div>
        </div>
        <div className="bg-[#0C0D12] p-5">
          <div className="text-[11px] text-[#A1A1AA]">Total Audits</div>
          <div className="mt-1.5 text-2xl font-semibold text-[#FAFAFA] tabular-nums">
            {projectAudits.length}
          </div>
        </div>
        <div className="bg-[#0C0D12] p-5">
          <div className="text-[11px] text-[#A1A1AA]">Open Issues</div>
          <div className="mt-1.5 text-2xl font-semibold text-[#F59E0B] tabular-nums">
            {openFindings.length}
          </div>
        </div>
        <div className="bg-[#0C0D12] p-5">
          <div className="text-[11px] text-[#A1A1AA]">PDF Reports</div>
          <div className="mt-1.5 text-2xl font-semibold text-[#10B981] tabular-nums">
            {projectReports.length}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Module Posture Radar</CardTitle>
            <CardDescription>
              Quality & security scores for {project.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PostureRadarChart audits={projectAudits} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Severity Distribution</CardTitle>
            <CardDescription>
              All issues detected in {project.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SeverityDonutChart findings={projectFindings} />
          </CardContent>
        </Card>
      </div>

      {/* Audits + Findings + Reports */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Audit Runs ({projectAudits.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {projectAudits.length === 0 ? (
              <p className="text-xs text-[#71717A]">No audits run yet.</p>
            ) : (
              projectAudits.map((a) => (
                <Link
                  key={a.id}
                  href={`/audits/${a.id}`}
                  className="block rounded-xl border border-white/[0.06] bg-[#08090D] p-3 hover:border-white/[0.15]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#3B82F6]">
                      {a.id}
                    </span>
                    <Badge
                      variant={a.status === "completed" ? "success" : "primary"}
                    >
                      {a.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <Progress value={a.progress} className="flex-1" />
                    <span className="font-mono text-xs text-[#A1A1AA]">
                      {a.overallScore !== null
                        ? `${a.overallScore}/100`
                        : `${a.progress}%`}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>PDF Reports ({projectReports.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {projectReports.length === 0 ? (
              <p className="text-xs text-[#71717A]">
                Run an audit to auto-generate a PDF report.
              </p>
            ) : (
              projectReports.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#08090D] p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#FAFAFA]">
                      {r.name}
                    </div>
                    <div className="text-[11px] text-[#71717A]">
                      {formatDate(r.generatedAt)} • {r.pageCount} pages
                    </div>
                  </div>
                  {backendConnected ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => downloadReportPdf(r)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Download
                    </Button>
                  ) : (
                    <Link href="/reports">
                      <Button size="sm" variant="secondary">
                        View
                      </Button>
                    </Link>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Open Bugs List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
            Open Bugs & Vulnerabilities ({openFindings.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {openFindings.length === 0 ? (
            <p className="text-xs text-[#10B981]">
              No open issues found for this project.
            </p>
          ) : (
            openFindings.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-white/[0.06] bg-[#08090D] p-3.5 space-y-1"
              >
                <div className="flex items-center gap-2">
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
                  <span className="font-mono text-xs text-[#06B6D4]">
                    {f.id}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#FAFAFA]">
                  {f.title}
                </div>
                <p className="text-xs text-[#A1A1AA]">{f.description}</p>
                <p className="text-xs text-[#10B981]">
                  <strong>How to Fix:</strong> {f.recommendation}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}

export default function ProjectOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050507] p-8 text-sm text-[#A1A1AA]">
          Loading project overview...
        </div>
      }
    >
      <ProjectOverviewContent />
    </Suspense>
  );
}
