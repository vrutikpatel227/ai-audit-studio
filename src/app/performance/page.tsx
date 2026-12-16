"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Gauge, Globe, Play, Timer, Zap } from "lucide-react";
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
import { getScoreBadgeVariant } from "@/lib/utils";

export default function PerformancePage() {
  const router = useRouter();
  const { audits, findings, projects, launchAudit } = useAppStore();

  const [testUrl, setTestUrl] = useState("http://127.0.0.1:3000");
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id ?? ""
  );
  const [running, setRunning] = useState(false);

  const perfEntries = audits
    .map((a) => {
      const mod = a.modules.find((m) => m.moduleId === "performance");
      if (!mod || mod.score === null) return null;
      return {
        auditId: a.id,
        project: a.projectName,
        label: `${a.projectName.slice(0, 14)} (${a.id.slice(-4)})`,
        score: mod.score,
        durationSeconds: mod.durationSeconds,
        summary: mod.summary,
        findingsCount: mod.findingsCount,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const avgPerfScore =
    perfEntries.length > 0
      ? Math.round(
          perfEntries.reduce((acc, e) => acc + e.score, 0) / perfEntries.length
        )
      : 0;

  const perfFindings = findings.filter((f) => f.moduleId === "performance");
  const openPerfFindings = perfFindings.filter((f) => f.status !== "resolved");

  const handleSpeedTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const project =
      projects.find((p) => p.id === selectedProjectId) ?? projects[0];
    if (!project || !testUrl.trim()) return;
    setRunning(true);
    try {
      const session = await launchAudit({
        project,
        environment: project.environment,
        sources: ["website_url"],
        moduleIds: ["performance", "website", "ai_analysis"],
        targetUrl: testUrl.trim(),
      });
      router.push(`/audits/live?id=${session.id}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <AppShell
      title="Performance Dashboard"
      description="Live server latency (TTFB), payload compression, and Lighthouse performance scores from your audited projects."
    >
      {/* Live Speed Test Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#06B6D4]" />
            Run Live Speed & Latency Audit
          </CardTitle>
          <CardDescription>
            Measure real server TTFB latency, Gzip/Brotli compression, and
            performance bottlenecks on any URL.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSpeedTest}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Globe className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <Input
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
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
            <Button type="submit" disabled={running || projects.length === 0}>
              <Play className="h-3.5 w-3.5" />
              {running ? "Testing Speed..." : "Test Performance"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/[0.08] rounded-xl overflow-hidden border border-white/[0.08]">
        <div className="bg-[#0D121F] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#94A3B8]">Avg Performance Score</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#F8FAFC] tabular-nums">
              {avgPerfScore > 0 ? `${avgPerfScore}/100` : "—"}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">
              Across {perfEntries.length} audit run(s)
            </div>
          </div>
          <Gauge className="h-7 w-7 text-[#06B6D4]" />
        </div>

        <div className="bg-[#0D121F] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#94A3B8]">Open Speed Issues</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#F59E0B] tabular-nums">
              {openPerfFindings.length}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">
              Latency & compression checks
            </div>
          </div>
          <Zap className="h-7 w-7 text-[#F59E0B]" />
        </div>

        <div className="bg-[#0D121F] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#94A3B8]">Audited Runs</div>
            <div className="mt-1.5 text-2xl font-semibold text-[#F8FAFC] tabular-nums">
              {perfEntries.length}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">
              Live database records
            </div>
          </div>
          <Timer className="h-7 w-7 text-[#10B981]" />
        </div>
      </div>

      {/* Live Performance Chart */}
      {perfEntries.length === 0 ? (
        <EmptyState
          icon={Gauge}
          title="No performance audits yet"
          description="Run a live speed test above to measure latency, compression, and performance scores."
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Audit Performance Scores</CardTitle>
              <CardDescription>
                Real scores from your completed audit sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={perfEntries}
                    margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.06)"
                    />
                    <XAxis
                      dataKey="label"
                      stroke="#64748B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#64748B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0D121F",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#F8FAFC",
                      }}
                    />
                    <Bar
                      dataKey="score"
                      name="Performance Score"
                      fill="#06B6D4"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Telemetry Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#94A3B8]">
                    <th className="py-2.5 pr-4">Audit ID</th>
                    <th className="py-2.5 pr-4">Project</th>
                    <th className="py-2.5 pr-4">Summary</th>
                    <th className="py-2.5 pr-4">Issues</th>
                    <th className="py-2.5">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {perfEntries.map((row) => (
                    <tr key={row.auditId}>
                      <td className="py-3 pr-4 font-mono text-[#06B6D4]">
                        {row.auditId}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#F8FAFC]">
                        {row.project}
                      </td>
                      <td className="py-3 pr-4 text-[#94A3B8]">
                        {row.summary}
                      </td>
                      <td className="py-3 pr-4 text-[#F8FAFC] tabular-nums">
                        {row.findingsCount}
                      </td>
                      <td className="py-3">
                        <Badge variant={getScoreBadgeVariant(row.score)}>
                          {row.score}/100
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}

      {/* Performance Findings */}
      {perfFindings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Detected Performance Issues ({perfFindings.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {perfFindings.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-white/[0.08] bg-[#090D16] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#F8FAFC]">
                    {f.title}
                  </span>
                  <Badge variant="warning" className="uppercase">
                    {f.severity}
                  </Badge>
                </div>
                <p className="text-xs text-[#94A3B8]">{f.description}</p>
                <p className="text-xs text-[#10B981]">
                  <strong>Fix:</strong> {f.recommendation}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      <LiveScanOverlay open={running} targetLabel={testUrl} />
    </AppShell>
  );
}
