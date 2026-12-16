"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Search,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/features/store/app-store";
import { formatDate } from "@/lib/utils";
import type { Finding, FindingSeverity, FindingStatus } from "@/types";

const SEVERITY_BADGE: Record<
  FindingSeverity,
  "critical" | "warning" | "primary" | "default" | "info"
> = {
  critical: "critical",
  high: "warning",
  medium: "primary",
  low: "info",
  info: "default",
};

const STATUS_LABELS: Record<FindingStatus, string> = {
  open: "Open",
  acknowledged: "Acknowledged",
  in_progress: "In Progress",
  resolved: "Resolved",
  accepted_risk: "Accepted Risk",
  false_positive: "False Positive",
};

export default function FindingsPage() {
  const { findings, projects, updateFindingStatus } = useAppStore();
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);

  const openCount = findings.filter((f) => f.status !== "resolved").length;
  const criticalCount = findings.filter(
    (f) => f.severity === "critical" && f.status !== "resolved"
  ).length;
  const highCount = findings.filter(
    (f) => f.severity === "high" && f.status !== "resolved"
  ).length;
  const resolvedCount = findings.filter((f) => f.status === "resolved").length;

  const filtered = findings.filter((f) => {
    const matchesQuery =
      !query.trim() ||
      f.title.toLowerCase().includes(query.toLowerCase()) ||
      f.affectedResource.toLowerCase().includes(query.toLowerCase()) ||
      f.projectName.toLowerCase().includes(query.toLowerCase()) ||
      (f.cwe?.toLowerCase().includes(query.toLowerCase()) ?? false);
    const matchesProject =
      projectFilter === "all" || f.projectId === projectFilter;
    const matchesSeverity =
      severityFilter === "all" || f.severity === severityFilter;
    const matchesStatus = statusFilter === "all" || f.status === statusFilter;
    return matchesQuery && matchesProject && matchesSeverity && matchesStatus;
  });

  const activeFinding = selectedFinding
    ? findings.find((f) => f.id === selectedFinding.id) ?? selectedFinding
    : null;

  return (
    <AppShell
      title="Issue Triage & Fix Queue (Findings)"
      description="Every bug, security vulnerability, and performance issue found across your audits — with plain-English fixes."
      actions={
        <Link href="/audits/new">
          <Button size="sm">Run New Audit</Button>
        </Link>
      }
    >
      {/* Clear Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.08] rounded-xl overflow-hidden border border-white/[0.08]">
        <div className="bg-[#0D121F] p-4">
          <div className="text-[11px] text-[#94A3B8]">Open Issues</div>
          <div className="mt-1 text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {openCount}
          </div>
          <div className="text-[11px] text-[#64748B]">Needs attention</div>
        </div>
        <div className="bg-[#0D121F] p-4">
          <div className="text-[11px] text-[#94A3B8]">Critical (Fix Now)</div>
          <div className="mt-1 text-2xl font-semibold text-[#EF4444] tabular-nums">
            {criticalCount}
          </div>
          <div className="text-[11px] text-[#64748B]">Immediate risk</div>
        </div>
        <div className="bg-[#0D121F] p-4">
          <div className="text-[11px] text-[#94A3B8]">High (Fix Soon)</div>
          <div className="mt-1 text-2xl font-semibold text-[#F59E0B] tabular-nums">
            {highCount}
          </div>
          <div className="text-[11px] text-[#64748B]">Next sprint priority</div>
        </div>
        <div className="bg-[#0D121F] p-4">
          <div className="text-[11px] text-[#94A3B8]">Resolved</div>
          <div className="mt-1 text-2xl font-semibold text-[#10B981] tabular-nums">
            {resolvedCount}
          </div>
          <div className="text-[11px] text-[#64748B]">Verified fixed</div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search issue, endpoint, CWE..."
            className="pl-9"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-10 rounded-lg border border-white/[0.1] bg-[#0D121F] px-3 text-xs text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="h-10 rounded-lg border border-white/[0.1] bg-[#0D121F] px-3 text-xs text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-white/[0.1] bg-[#0D121F] px-3 text-xs text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No issues found"
          description="Either all issues are resolved or none match your current filters. Launch an audit to scan a target."
          action={
            <Link href="/audits/new">
              <Button size="sm">Run New Audit</Button>
            </Link>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#090D16] text-[11px] uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Issue & What&apos;s Wrong</th>
                  <th className="py-3 px-4">Target / Project</th>
                  <th className="py-3 px-4">How to Fix</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((finding) => (
                  <tr
                    key={finding.id}
                    className="align-top hover:bg-white/[0.02]"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge
                        variant={SEVERITY_BADGE[finding.severity]}
                        className="uppercase"
                      >
                        {finding.severity}
                      </Badge>
                      <div className="mt-1 font-mono text-[10px] text-[#64748B]">
                        {finding.id}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-[#F8FAFC]">
                        {finding.title}
                      </div>
                      <p className="mt-1 text-[#94A3B8] leading-relaxed line-clamp-2">
                        {finding.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <div className="font-medium text-[#F8FAFC]">
                        {finding.projectName}
                      </div>
                      <code className="mt-1 block truncate font-mono text-[11px] text-[#06B6D4]">
                        {finding.affectedResource}
                      </code>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs text-[#10B981] leading-relaxed">
                      {finding.recommendation}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={finding.status}
                        onChange={(e) =>
                          updateFindingStatus(
                            finding.id,
                            e.target.value as FindingStatus
                          )
                        }
                        aria-label={`Status for ${finding.id}`}
                        className="h-8 rounded-md border border-white/[0.1] bg-[#07090F] px-2 text-xs text-[#F8FAFC]"
                      >
                        {Object.entries(STATUS_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedFinding(finding)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Finding Detail Modal */}
      <Modal
        open={Boolean(activeFinding)}
        onClose={() => setSelectedFinding(null)}
        title={activeFinding?.title}
        description={
          activeFinding
            ? `${activeFinding.id} • ${activeFinding.projectName} • Detected ${formatDate(activeFinding.detectedAt)}`
            : undefined
        }
        className="max-w-2xl"
      >
        {activeFinding && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={SEVERITY_BADGE[activeFinding.severity]}
                className="uppercase"
              >
                {activeFinding.severity}
              </Badge>
              <Badge variant="default">{activeFinding.moduleName}</Badge>
              {activeFinding.cvss && (
                <Badge variant="critical">CVSS {activeFinding.cvss}</Badge>
              )}
              {activeFinding.cwe && (
                <Badge variant="default">{activeFinding.cwe}</Badge>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Affected Resource
              </div>
              <code className="mt-1 block rounded-lg border border-white/[0.08] bg-[#07090F] px-3 py-2 font-mono text-xs text-[#06B6D4]">
                {activeFinding.affectedResource}
              </code>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                What&apos;s Wrong (Plain English)
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                {activeFinding.description}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Observed Test Evidence
              </div>
              <pre className="mt-1 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#07090F] p-3 font-mono text-xs text-[#F8FAFC]">
                {activeFinding.evidence}
              </pre>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                How to Fix It
              </div>
              <div className="mt-1 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-xs sm:text-sm text-[#F8FAFC] leading-relaxed">
                {activeFinding.recommendation}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3">
              <span className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                {activeFinding.severity === "critical" ? (
                  <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                )}
                Triage Status:
              </span>
              <select
                value={activeFinding.status}
                onChange={(e) =>
                  updateFindingStatus(
                    activeFinding.id,
                    e.target.value as FindingStatus
                  )
                }
                className="h-9 rounded-lg border border-white/[0.1] bg-[#07090F] px-3 text-xs text-[#F8FAFC]"
              >
                {Object.entries(STATUS_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
