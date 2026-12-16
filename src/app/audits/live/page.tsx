"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FastForward,
  Loader2,
  Plus,
  Radio,
  ShieldAlert,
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

function LiveAuditMonitorContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");

  const {
    audits,
    findings,
    reports,
    advanceAuditSimulation,
    downloadReportPdf,
    getReportPdfUrl,
    backendConnected,
  } = useAppStore();

  const [nowClock, setNowClock] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>(requestedId ?? "");
  const [pdfViewUrl, setPdfViewUrl] = useState<string | null>(null);

  // Live local clock
  useEffect(() => {
    const update = () => setNowClock(formatDateTime(new Date().toISOString()));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  const activeAudit =
    audits.find((a) => a.id === selectedId) ??
    audits.find((a) => a.status === "running") ??
    audits[0] ??
    null;

  // Auto-advance if a running audit is selected
  useEffect(() => {
    if (!activeAudit || activeAudit.status !== "running") return;
    const timer = setInterval(() => {
      advanceAuditSimulation(activeAudit.id);
    }, 2500);
    return () => clearInterval(timer);
  }, [activeAudit, advanceAuditSimulation]);

  if (!activeAudit) {
    return (
      <AppShell title="Live Audit Monitor">
        <EmptyState
          icon={Radio}
          title="No active or recent audits"
          description="Launch a new audit to watch live module execution, findings discovery, and PDF compilation in real time."
          action={
            <Link href="/audits/new">
              <Button>
                <Plus className="h-4 w-4" />
                Start New Audit
              </Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const auditFindings = findings.filter((f) => f.auditId === activeAudit.id);
  const auditReport = reports.find((r) => r.auditId === activeAudit.id);
  const isRunning = activeAudit.status === "running";

  return (
    <AppShell
      title="Live Audit Monitor"
      description={`Real-time execution stream • Local Time: ${nowClock || "Syncing..."}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {audits.length > 1 && (
            <select
              value={activeAudit.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-8 rounded-lg border border-white/[0.1] bg-[#0C0D12] px-2.5 text-xs text-[#FAFAFA]"
            >
              {audits.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.projectName} ({a.status})
                </option>
              ))}
            </select>
          )}
          {isRunning && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => advanceAuditSimulation(activeAudit.id)}
            >
              <FastForward className="h-3.5 w-3.5" />
              Advance Step
            </Button>
          )}
          {auditReport && backendConnected && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  const url = await getReportPdfUrl(auditReport);
                  if (url) setPdfViewUrl(url);
                }}
              >
                <Eye className="h-3.5 w-3.5" />
                View PDF
              </Button>
              <Button
                variant="accent"
                size="sm"
                onClick={() => downloadReportPdf(auditReport)}
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </Button>
            </>
          )}
          <Link href="/audits/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" />
              New Live Audit
            </Button>
          </Link>
        </div>
      }
    >
      {/* Top Live Status Banner */}
      <Card className="overflow-hidden">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
                isRunning
                  ? "border-[#3B82F6]/40 bg-[#3B82F6]/15 text-[#3B82F6]"
                  : "border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
              }`}
            >
              {isRunning ? (
                <Radio className="h-6 w-6 animate-pulse" />
              ) : (
                <CheckCircle2 className="h-6 w-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#06B6D4]">
                  {activeAudit.id}
                </span>
                <h2 className="text-lg font-semibold text-[#FAFAFA]">
                  {activeAudit.projectName}
                </h2>
                <Badge
                  variant={isRunning ? "primary" : "success"}
                  className="capitalize"
                >
                  {isRunning ? "Live Scanning" : activeAudit.status}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Started: {formatDateTime(activeAudit.startedAt)} • Environment:{" "}
                <span className="capitalize text-[#FAFAFA]">
                  {activeAudit.environment}
                </span>{" "}
                • Triggered by {activeAudit.triggeredBy}
              </p>
            </div>
          </div>

          <div className="w-full md:w-72 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A1A1AA]">Execution Progress</span>
              <span className="font-mono font-semibold text-[#FAFAFA] tabular-nums">
                {activeAudit.progress}%{" "}
                {activeAudit.overallScore !== null &&
                  `• Score ${activeAudit.overallScore}/100`}
              </span>
            </div>
            <Progress value={activeAudit.progress} className="h-2.5" />
          </div>
        </CardContent>
      </Card>

      {/* Live Modules + Live Execution Stream */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#FAFAFA] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#3B82F6]" />
              Live Engine Matrix ({activeAudit.modules.length})
            </h3>
            <Link
              href={`/audits/${activeAudit.id}`}
              className="text-xs text-[#3B82F6] hover:underline"
            >
              Open Full Audit Detail →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeAudit.modules.map((mod, i) => (
              <motion.div
                key={mod.moduleId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#FAFAFA]">
                      {mod.name}
                    </div>
                    <div className="font-mono text-[10px] text-[#71717A]">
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
                      Scanning
                    </Badge>
                  ) : (
                    <Badge variant="default">Queued</Badge>
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {mod.summary}
                </p>
                <div className="flex items-center justify-between pt-1 text-[11px] text-[#71717A]">
                  <span>
                    Checks: {mod.testsPassed}/{mod.testsTotal}
                  </span>
                  <span>Issues: {mod.findingsCount}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right: Live Timeline & Discovered Bugs */}
        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Live Execution Stream</CardTitle>
              <CardDescription>
                Real-time timestamps from audit runner
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeAudit.timeline.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  {item.status === "done" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  ) : item.status === "active" ? (
                    <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#3B82F6]" />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                  )}
                  <div>
                    <div className="font-mono text-[11px] text-[#71717A]">
                      {item.time}
                    </div>
                    <div className="text-xs text-[#FAFAFA]">{item.event}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
                Discovered Bugs ({auditFindings.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {auditFindings.length === 0 ? (
                <p className="text-xs text-[#71717A]">
                  No issues flagged yet in this session.
                </p>
              ) : (
                auditFindings.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border border-white/[0.06] bg-[#08090D] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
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
                        {f.id}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#FAFAFA]">
                      {f.title}
                    </div>
                    <div className="text-[11px] text-[#10B981]">
                      Fix: {f.recommendation}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* In-Portal PDF Viewer Modal */}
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
          <div className="space-y-3">
            <iframe
              src={pdfViewUrl}
              title="Live Audit PDF Report"
              className="h-[64vh] w-full rounded-xl border border-white/[0.1] bg-white"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(pdfViewUrl, "_blank")}
              >
                Open Full Screen
              </Button>
              {auditReport && (
                <Button
                  size="sm"
                  onClick={() => downloadReportPdf(auditReport)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}

export default function LiveAuditPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050507] p-8 text-sm text-[#A1A1AA]">
          Loading live audit monitor...
        </div>
      }
    >
      <LiveAuditMonitorContent />
    </Suspense>
  );
}
