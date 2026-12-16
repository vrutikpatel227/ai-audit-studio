"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Globe,
  Lock,
  Play,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LiveScanOverlay } from "@/components/audit/live-scan-overlay";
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
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/features/store/app-store";

export default function SecurityCenterPage() {
  const router = useRouter();
  const { findings, audits, projects, launchAudit } = useAppStore();

  const [quickUrl, setQuickUrl] = useState("http://127.0.0.1:3000");
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id ?? ""
  );
  const [scanning, setScanning] = useState(false);

  const securityFindings = findings.filter(
    (f) => f.moduleId === "security" || f.severity === "critical"
  );
  const openSecurity = securityFindings.filter((f) => f.status !== "resolved");
  const criticalCount = openSecurity.filter(
    (f) => f.severity === "critical"
  ).length;
  const rateLimitIssues = openSecurity.filter((f) => f.cwe === "CWE-770").length;

  const secModuleScores = audits
    .flatMap((a) => a.modules)
    .filter((m) => m.moduleId === "security" && m.score !== null)
    .map((m) => m.score as number);
  const avgSecScore =
    secModuleScores.length > 0
      ? Math.round(
          secModuleScores.reduce((a, b) => a + b, 0) / secModuleScores.length
        )
      : 0;

  const handleQuickScan = async (e: React.FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
    if (!project || !quickUrl.trim()) return;
    setScanning(true);
    try {
      const session = await launchAudit({
        project,
        environment: project.environment,
        sources: ["website_url"],
        moduleIds: ["security", "website", "ai_analysis"],
        targetUrl: quickUrl.trim(),
      });
      router.push(`/audits/live?id=${session.id}`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <AppShell
      title="Security Center"
      description="Live security posture across your audited URLs, headers, CORS policies, and rate-limit protection."
    >
      {/* Quick Security Scan Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#06B6D4]" />
            Run Live Security Check
          </CardTitle>
          <CardDescription>
            Test any URL for missing security headers, CORS misconfiguration,
            burst rate-limiting (HTTP 429), and exposed files (.env / .git).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleQuickScan}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Globe className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <Input
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder="https://your-app.com"
                className="pl-9"
                required
              />
            </div>
            {projects.length > 0 && (
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="h-10 rounded-lg border border-white/[0.1] bg-[#07090F] px-3 text-xs text-[#F8FAFC]"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            <Button type="submit" disabled={scanning || projects.length === 0}>
              <Play className="h-3.5 w-3.5" />
              {scanning ? "Scanning..." : "Scan Security Now"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Live Posture Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-px bg-white/[0.08] rounded-xl overflow-hidden border border-white/[0.08]">
        <div className="bg-[#0D121F] p-5">
          <div className="text-xs text-[#94A3B8]">Security Score</div>
          <div className="mt-1.5 text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {avgSecScore > 0 ? `${avgSecScore}/100` : "—"}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            From {secModuleScores.length} security scan(s)
          </div>
        </div>

        <div className="bg-[#0D121F] p-5">
          <div className="text-xs text-[#94A3B8]">Open Security Risks</div>
          <div className="mt-1.5 text-2xl font-semibold text-[#F59E0B] tabular-nums">
            {openSecurity.length}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {criticalCount} Critical unresolved
          </div>
        </div>

        <div className="bg-[#0D121F] p-5">
          <div className="text-xs text-[#94A3B8]">Rate-Limit Protection</div>
          <div className="mt-1.5 flex items-center gap-2">
            {rateLimitIssues > 0 ? (
              <Badge variant="warning">Missing on {rateLimitIssues} target(s)</Badge>
            ) : (
              <Badge variant="success">Protected / Clear</Badge>
            )}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Burst request flooding check
          </div>
        </div>

        <div className="bg-[#0D121F] p-5">
          <div className="text-xs text-[#94A3B8]">Transport & Headers</div>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-[#F8FAFC]">
            <Lock className="h-4 w-4 text-[#06B6D4]" />
            <span>CSP • CORS • TLS</span>
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Automated header verification
          </div>
        </div>
      </div>

      {/* Live Security Findings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              Active Security Vulnerabilities ({openSecurity.length})
            </CardTitle>
            <CardDescription>
              Prioritized by severity and CWE — click Triage Queue to update
              status
            </CardDescription>
          </div>
          <Link href="/findings">
            <Button variant="secondary" size="sm">
              Open Triage Queue
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {openSecurity.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No open security vulnerabilities"
              description="All detected security issues are resolved, or run a live security check above to inspect a target."
            />
          ) : (
            <div className="space-y-3">
              {openSecurity.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-white/[0.08] bg-[#090D16] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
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
                      {f.cwe && <Badge variant="default">{f.cwe}</Badge>}
                      {f.cvss && (
                        <Badge variant="critical">CVSS {f.cvss}</Badge>
                      )}
                    </div>
                    <span className="text-xs text-[#64748B]">
                      {f.projectName}
                    </span>
                  </div>

                  <div className="flex items-start gap-2">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <div className="text-sm font-semibold text-[#F8FAFC]">
                      {f.title}
                    </div>
                  </div>

                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    <strong className="text-[#F8FAFC]">Problem:</strong>{" "}
                    {f.description}
                  </p>
                  <p className="text-xs text-[#10B981] leading-relaxed">
                    <strong>Fix:</strong> {f.recommendation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <LiveScanOverlay open={scanning} targetLabel={quickUrl} />
    </AppShell>
  );
}
