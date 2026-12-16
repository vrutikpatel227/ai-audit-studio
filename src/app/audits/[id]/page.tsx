"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FastForward,
  FileText,
  Loader2,
  Trash2,
  XCircle,
} from "lucide-react";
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
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/features/store/app-store";
import { formatDateTime, getScoreBadgeVariant } from "@/lib/utils";

function AuditDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    audits,
    findings,
    reports,
    advanceAuditSimulation,
    deleteAudit,
    exportAuditJson,
    projects,
    createReport,
    downloadReportPdf,
    getReportPdfUrl,
    backendConnected,
  } = useAppStore();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pdfViewUrl, setPdfViewUrl] = useState<string | null>(null);

  const audit = audits.find((a) => a.id === params.id);

  // Auto-advance simulated running audits every 3 seconds
  useEffect(() => {
    if (!audit || audit.status !== "running") return;
    const timer = setInterval(() => {
      advanceAuditSimulation(audit.id);
    }, 3000);
    return () => clearInterval(timer);
  }, [audit, advanceAuditSimulation]);

  if (!audit) {
    return (
      <AppShell title="Audit Session Not Found">
        <EmptyState
          icon={XCircle}
          title="Audit session not found"
          description="This audit ID does not exist in your current workspace."
          action={
            <Link href="/audits">
              <Button>Back to Audit History</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const completedCount = audit.modules.filter(
    (m) => m.status === "completed"
  ).length;
  const runningCount = audit.modules.filter(
    (m) => m.status === "running"
  ).length;
  const pendingCount = audit.modules.filter(
    (m) => m.status === "pending"
  ).length;
  const failedCount = audit.modules.filter((m) => m.status === "failed").length;

  const project = projects.find((p) => p.id === audit.projectId);
  const auditFindings = findings.filter((f) => f.auditId === audit.id);
  const auditReport = reports.find((r) => r.auditId === audit.id);

  return (
    <AppShell
      title={`${audit.projectName} — ${audit.id}`}
      description={`Environment: ${audit.environment} • Triggered by ${audit.triggeredBy} • Started ${formatDateTime(audit.startedAt)}`}
      actions={
        <div className="flex items-center gap-2">
          {audit.status === "running" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => advanceAuditSimulation(audit.id)}
            >
              <FastForward className="h-4 w-4" />
              Advance Step
            </Button>
          )}
          {audit.status === "completed" && project && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => exportAuditJson(audit.id)}
              >
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
              {auditReport && backendConnected && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    const url = await getReportPdfUrl(auditReport);
                    if (url) setPdfViewUrl(url);
                  }}
                >
                  <Eye className="h-4 w-4" />
                  View PDF
                </Button>
              )}
              <Button
                size="sm"
                onClick={async () => {
                  if (auditReport && backendConnected) {
                    await downloadReportPdf(auditReport);
                    return;
                  }
                  const created = await createReport({
                    project,
                    audit,
                    reportType: "complete_enterprise",
                  });
                  if (backendConnected) {
                    await downloadReportPdf(created);
                  } else {
                    router.push("/reports");
                  }
                }}
              >
                <FileText className="h-4 w-4" />
                {auditReport ? "Download PDF" : "Generate PDF Report"}
              </Button>
            </>
          )}
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      }
    >
      {/* Top Status Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[#94A3B8]">Overall Status</div>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant={
                  audit.status === "completed"
                    ? "success"
                    : audit.status === "running"
                    ? "primary"
                    : "critical"
                }
                className="capitalize"
              >
                {audit.status}
              </Badge>
              <span className="font-mono text-sm font-bold text-[#F8FAFC]">
                {audit.progress}%
              </span>
            </div>
            <Progress value={audit.progress} className="mt-3" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[#94A3B8]">Completed Modules</div>
            <div className="mt-2 text-2xl font-bold text-[#22C55E]">
              {completedCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[#94A3B8]">Running Modules</div>
            <div className="mt-2 text-2xl font-bold text-[#3B82F6]">
              {runningCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[#94A3B8]">Pending / Failed</div>
            <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
              {pendingCount}{" "}
              <span className="text-sm font-normal text-[#EF4444]">
                / {failedCount}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[#94A3B8]">Overall Health Score</div>
            <div className="mt-2 text-2xl font-bold text-[#F8FAFC]">
              {audit.overallScore !== null ? `${audit.overallScore}/100` : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical & Bug Findings Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              Critical & Bug Findings Table ({auditFindings.length})
            </CardTitle>
            <CardDescription>
              Clear breakdown of detected issues, affected endpoints, and exact
              fixes
            </CardDescription>
          </div>
          <Link href="/findings">
            <Button variant="secondary" size="sm">
              Open Triage Center
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {auditFindings.length === 0 ? (
            <p className="text-xs text-[#10B981] py-3">
              No critical or high bugs recorded in this audit session.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 pr-3">Severity</th>
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 pr-3">Issue / Problem</th>
                  <th className="py-2.5 pr-3">Target</th>
                  <th className="py-2.5">How to Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {auditFindings.map((f) => (
                  <tr key={f.id} className="align-top">
                    <td className="py-3 pr-3">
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
                    </td>
                    <td className="py-3 pr-3 font-mono text-[#06B6D4]">
                      {f.id}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#F8FAFC]">
                        {f.title}
                      </div>
                      <div className="mt-1 text-[#94A3B8] leading-relaxed">
                        {f.description}
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-[#94A3B8]">
                      {f.affectedResource}
                    </td>
                    <td className="py-3 text-[#10B981] leading-relaxed">
                      {f.recommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Modules Grid + Execution Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          <h2 className="text-base font-semibold text-[#F8FAFC]">
            Audit Module Results ({audit.modules.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {audit.modules.map((mod) => (
              <Card key={mod.moduleId}>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[#F8FAFC]">
                        {mod.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#64748B]">
                        {mod.engine}
                      </div>
                    </div>
                    {mod.status === "completed" && mod.score !== null ? (
                      <Badge variant={getScoreBadgeVariant(mod.score)}>
                        {mod.score}/100
                      </Badge>
                    ) : mod.status === "running" ? (
                      <Badge variant="primary">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Running
                      </Badge>
                    ) : mod.status === "failed" ? (
                      <Badge variant="critical">Failed</Badge>
                    ) : (
                      <Badge variant="default">Pending</Badge>
                    )}
                  </div>

                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {mod.summary}
                  </p>

                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-[#64748B]">
                    <span>
                      Checks: {mod.testsPassed}/{mod.testsTotal}
                    </span>
                    <span>Findings: {mod.findingsCount}</span>
                    <span>{mod.durationSeconds}s</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle>Execution Timeline</CardTitle>
            <CardDescription>Worker orchestration log</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {audit.timeline.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                {item.status === "done" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                ) : item.status === "active" ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#3B82F6]" />
                ) : (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                )}
                <div>
                  <div className="font-mono text-[11px] text-[#64748B]">
                    {item.time}
                  </div>
                  <div className="text-xs text-[#F8FAFC] leading-relaxed">
                    {item.event}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={Boolean(pdfViewUrl)}
        onClose={() => {
          if (pdfViewUrl) URL.revokeObjectURL(pdfViewUrl);
          setPdfViewUrl(null);
        }}
        title={auditReport?.name ?? "Technical Audit Report"}
        description="In-portal PDF viewer — inspect the full report without downloading."
        className="max-w-4xl"
      >
        {pdfViewUrl && (
          <iframe
            src={pdfViewUrl}
            title="Audit PDF Report"
            className="h-[68vh] w-full rounded-xl border border-white/[0.1] bg-white"
          />
        )}
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Audit from Database?"
        description="Choose whether to permanently delete this audit session, its findings, and linked reports."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
            Keep Audit
          </Button>
          <Button
            variant="dangerSolid"
            onClick={async () => {
              await deleteAudit(audit.id);
              router.push("/audits");
            }}
          >
            Delete from Database
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}

export default function AuditDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D18] p-8 text-sm text-[#94A3B8]">
          Loading audit telemetry...
        </div>
      }
    >
      <AuditDetailContent />
    </Suspense>
  );
}
