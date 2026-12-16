"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  GitCompare,
  History,
  Plus,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import {
  useAppStore,
  type AuditCompareResult,
} from "@/features/store/app-store";
import { formatDateTime } from "@/lib/utils";
import type { AuditSession } from "@/types";

export default function AuditHistoryPage() {
  const { audits, deleteAudit, compareAudits } = useAppStore();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingAudit, setDeletingAudit] = useState<AuditSession | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  // Compare Audits state
  const [compareOpen, setCompareOpen] = useState(false);
  const completedAudits = audits.filter((a) => a.status === "completed");
  const [baseId, setBaseId] = useState(completedAudits[1]?.id ?? completedAudits[0]?.id ?? "");
  const [targetId, setTargetId] = useState(completedAudits[0]?.id ?? "");
  const [compareResult, setCompareResult] = useState<AuditCompareResult | null>(null);

  const filtered = audits.filter((a) =>
    statusFilter === "all" ? true : a.status === statusFilter
  );

  const handleConfirmDelete = async () => {
    if (!deletingAudit) return;
    setDeletingBusy(true);
    try {
      await deleteAudit(deletingAudit.id);
      setDeletingAudit(null);
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleRunCompare = async () => {
    if (!baseId || !targetId) return;
    const res = await compareAudits(baseId, targetId);
    setCompareResult(res);
  };

  return (
    <AppShell
      title="Audit History"
      description="Inspect, compare, or delete software audit sessions from your workspace database."
      actions={
        <div className="flex items-center gap-2">
          {completedAudits.length >= 2 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setBaseId(completedAudits[1]?.id ?? completedAudits[0].id);
                setTargetId(completedAudits[0].id);
                setCompareResult(null);
                setCompareOpen(true);
              }}
            >
              <GitCompare className="h-4 w-4" />
              Compare Audits
            </Button>
          )}
          <Link href="/audits/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              New Audit
            </Button>
          </Link>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {["all", "running", "completed", "failed"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
              statusFilter === st
                ? "bg-[#3B82F6] text-white"
                : "bg-[#0D121F] text-[#94A3B8] border border-white/[0.08] hover:text-[#F8FAFC]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No audits match this filter"
          description="Try switching the status filter or launch a new audit session."
          action={
            <Link href="/audits/new">
              <Button size="sm">Launch New Audit</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((audit) => (
            <Card
              key={audit.id}
              className="hover:border-white/[0.15] transition-colors"
            >
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#06B6D4]">
                      {audit.id}
                    </span>
                    <span className="text-base font-semibold text-[#F8FAFC]">
                      {audit.projectName}
                    </span>
                    <Badge variant="default" className="capitalize">
                      {audit.environment}
                    </Badge>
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
                  </div>
                  <div className="text-xs text-[#94A3B8]">
                    Started {formatDateTime(audit.startedAt)} • Triggered by{" "}
                    {audit.triggeredBy} • {audit.modules.length} modules
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="w-32">
                    <div className="flex justify-between text-[11px] text-[#94A3B8] mb-1">
                      <span>Progress</span>
                      <span className="font-mono">{audit.progress}%</span>
                    </div>
                    <Progress value={audit.progress} />
                  </div>
                  <div className="text-right min-w-[56px]">
                    <div className="text-[11px] text-[#64748B]">Score</div>
                    <div className="text-lg font-bold text-[#F8FAFC] tabular-nums">
                      {audit.overallScore !== null
                        ? `${audit.overallScore}`
                        : "—"}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${audit.id}`}
                    onClick={() => setDeletingAudit(audit)}
                    className="hover:text-[#EF4444]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Link href={`/audits/${audit.id}`}>
                    <Button variant="secondary" size="sm">
                      Inspect
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Audit Confirmation Choice Modal */}
      <Modal
        open={Boolean(deletingAudit)}
        onClose={() => !deletingBusy && setDeletingAudit(null)}
        title="Delete Audit Session?"
        description="Choose whether to permanently remove this audit session and its findings/reports from the database."
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-white/[0.08] bg-[#07090F] p-3.5 text-xs space-y-1">
            <div className="font-mono text-[#06B6D4]">{deletingAudit?.id}</div>
            <div className="font-semibold text-[#F8FAFC]">
              {deletingAudit?.projectName}
            </div>
            <div className="text-[#94A3B8]">
              Deleting this audit removes its module results, associated findings,
              and compiled reports from the database.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={deletingBusy}
              onClick={() => setDeletingAudit(null)}
            >
              Keep Audit
            </Button>
            <Button
              variant="dangerSolid"
              disabled={deletingBusy}
              onClick={handleConfirmDelete}
            >
              {deletingBusy ? "Deleting..." : "Delete from Database"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Compare Audits Modal (Unique Feature) */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Audit Regression & Score Comparison"
        description="Compare two completed audit runs to track health score improvements and module regressions."
        className="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Baseline Audit
              </label>
              <select
                value={baseId}
                onChange={(e) => setBaseId(e.target.value)}
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#07090F] px-3 text-xs text-[#F8FAFC]"
              >
                {completedAudits.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.projectName} ({a.overallScore}/100)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Target Audit
              </label>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#07090F] px-3 text-xs text-[#F8FAFC]"
              >
                {completedAudits.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.projectName} ({a.overallScore}/100)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button size="sm" onClick={handleRunCompare}>
            <GitCompare className="h-3.5 w-3.5" />
            Compare Runs
          </Button>

          {compareResult && (
            <div className="space-y-3 border-t border-white/[0.08] pt-4">
              <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#07090F] p-3.5">
                <span className="text-xs text-[#94A3B8]">
                  Overall Health Score Delta
                </span>
                <span
                  className={`font-mono text-base font-bold ${
                    (compareResult.overallDelta ?? 0) >= 0
                      ? "text-[#10B981]"
                      : "text-[#EF4444]"
                  }`}
                >
                  {compareResult.overallDelta !== null
                    ? `${compareResult.overallDelta >= 0 ? "+" : ""}${compareResult.overallDelta} pts`
                    : "N/A"}
                </span>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-[#07090F]">
                {compareResult.moduleDiffs.map((m) => (
                  <div
                    key={m.moduleId}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-medium text-[#F8FAFC]">{m.name}</span>
                    <div className="flex items-center gap-4 font-mono tabular-nums">
                      <span className="text-[#64748B]">
                        {m.baseScore ?? "—"} → {m.targetScore ?? "—"}
                      </span>
                      <span
                        className={
                          m.delta === null
                            ? "text-[#64748B]"
                            : m.delta >= 0
                            ? "text-[#10B981]"
                            : "text-[#EF4444]"
                        }
                      >
                        {m.delta !== null
                          ? `${m.delta >= 0 ? "+" : ""}${m.delta}`
                          : "—"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </AppShell>
  );
}
