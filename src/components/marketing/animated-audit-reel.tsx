"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Database,
  FileText,
  Gauge,
  Globe,
  Pause,
  Play,
  ShieldAlert,
  Webhook,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SCENES = [
  {
    id: "discover",
    label: "1. Connect & Map",
    title: "Multi-Target Discovery",
    subtitle: "app.novapay.io + OpenAPI + PostgreSQL",
  },
  {
    id: "security",
    label: "2. Security & Burst",
    title: "Live Attack Surface & Rate-Limit Probe",
    subtitle: "Headers, CORS, CWE-770 Burst & Sensitive Paths",
  },
  {
    id: "telemetry",
    label: "3. Speed & Quality",
    title: "Performance, SEO & Accessibility",
    subtitle: "TTFB Latency, Compression & WCAG Landmarks",
  },
  {
    id: "report",
    label: "4. PDF Report",
    title: "Technical Audit Deliverable",
    subtitle: "Severity Tables, Evidence & Fix Guide",
  },
];

export function AnimatedAuditReel() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [playing]);

  const scene = SCENES[sceneIdx];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0C0D12] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
      {/* Top Player Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#08090D] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause reel" : "Play reel"}
            className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.06] text-[#FAFAFA] hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            {playing ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
          </button>
          <span className="text-xs font-medium text-[#FAFAFA]">
            {scene.title}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#71717A]">
            — {scene.subtitle}
          </span>
        </div>
        <Badge variant="success">Live Engine Preview</Badge>
      </div>

      {/* Animated Viewport */}
      <div className="relative h-[290px] sm:h-[310px] overflow-hidden p-5">
        {/* Subtle animated scanline */}
        {playing && (
          <motion.div
            key={`beam-${sceneIdx}`}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 300, opacity: [0, 0.5, 0] }}
            transition={{ duration: 2.2, ease: "linear", repeat: Infinity }}
            className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-[#3B82F6]/10 to-transparent"
          />
        )}

        <AnimatePresence mode="wait">
          {sceneIdx === 0 && (
            <motion.div
              key="scene-0"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="h-full flex flex-col justify-between"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { icon: Globe, name: "Web Application", target: "https://app.novapay.io", status: "TLS 1.3 Verified" },
                  { icon: Webhook, name: "OpenAPI 3.1", target: "api.novapay.io/openapi.json", status: "78 Endpoints Mapped" },
                  { icon: Database, name: "PostgreSQL RO", target: "ledger-ro.internal:5432", status: "Schema Indexed" },
                ].map((node, i) => {
                  const Icon = node.icon;
                  return (
                    <motion.div
                      key={node.name}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.12 }}
                      className="rounded-xl border border-white/[0.08] bg-[#13151D] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-[#3B82F6]" />
                        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                      </div>
                      <div className="mt-3 text-xs font-semibold text-[#FAFAFA]">
                        {node.name}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-[#71717A]">
                        {node.target}
                      </div>
                      <div className="mt-2 text-[11px] text-[#10B981]">
                        {node.status}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#08090D] p-3.5 flex items-center justify-between">
                <span className="text-xs text-[#A1A1AA]">
                  Dispatching 12 isolated audit engines...
                </span>
                <div className="w-40 h-1.5 rounded-full bg-[#1A1D28] overflow-hidden">
                  <motion.div
                    initial={{ width: "10%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3.2, ease: "easeInOut" }}
                    className="h-full bg-[#3B82F6]"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {sceneIdx === 1 && (
            <motion.div
              key="scene-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="h-full flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                {[
                  { sev: "CRITICAL", text: "Broken Object Level Auth (CWE-639) on /v2/invoices/{id}/pdf", color: "#EF4444" },
                  { sev: "HIGH", text: "No Rate Limiting (CWE-770): 10/10 burst requests accepted without 429", color: "#F59E0B" },
                  { sev: "HIGH", text: "Missing Content-Security-Policy (CSP) header on root document", color: "#F59E0B" },
                  { sev: "PASS", text: "Sensitive paths (/.env, /.git/config) properly blocked (404)", color: "#10B981" },
                ].map((row, idx) => (
                  <motion.div
                    key={row.text}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.15 }}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#13151D] px-3.5 py-2.5 text-xs"
                  >
                    <span
                      className="w-16 shrink-0 text-center rounded-full py-0.5 font-mono text-[10px] font-bold"
                      style={{
                        backgroundColor: `${row.color}20`,
                        color: row.color,
                      }}
                    >
                      {row.sev}
                    </span>
                    <span className="truncate text-[#FAFAFA]">{row.text}</span>
                  </motion.div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#71717A] px-1">
                <span>OWASP ZAP + Semgrep + Live Burst Probe</span>
                <span className="text-[#F59E0B] font-medium">3 Actionable Fixes</span>
              </div>
            </motion.div>
          )}

          {sceneIdx === 2 && (
            <motion.div
              key="scene-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="h-full flex flex-col justify-between"
            >
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "TTFB Latency", value: "142 ms", pct: 88, color: "#10B981" },
                  { label: "SEO Score", value: "94 / 100", pct: 94, color: "#3B82F6" },
                  { label: "WCAG 2.2", value: "89 / 100", pct: 89, color: "#8B5CF6" },
                ].map((metric, idx) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-white/[0.08] bg-[#13151D] p-3.5"
                  >
                    <div className="text-[11px] text-[#A1A1AA]">{metric.label}</div>
                    <div className="mt-1 text-lg font-semibold text-[#FAFAFA] tabular-nums">
                      {metric.value}
                    </div>
                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#1A1D28] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.pct}%` }}
                        transition={{ duration: 0.9, delay: idx * 0.12 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: metric.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#13151D] p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs text-[#FAFAFA]">
                  <Gauge className="h-4 w-4 text-[#10B981]" />
                  <span>Gzip/Brotli compression & semantic HTML verified</span>
                </div>
                <Badge variant="primary">86 / 100 Overall</Badge>
              </div>
            </motion.div>
          )}

          {sceneIdx === 3 && (
            <motion.div
              key="scene-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="h-full flex flex-col justify-between"
            >
              <div className="rounded-xl border border-white/[0.1] bg-[#13151D] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#3B82F6]" />
                    <span className="text-xs font-semibold text-[#FAFAFA]">
                      Enterprise_Audit_Report.pdf
                    </span>
                  </div>
                  <Badge variant="success">Ready for Download</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-lg bg-[#08090D] p-2.5 border border-white/[0.06]">
                    <div className="text-[#71717A]">Module Table</div>
                    <div className="mt-0.5 font-semibold text-[#FAFAFA]">12 Engines</div>
                  </div>
                  <div className="rounded-lg bg-[#08090D] p-2.5 border border-white/[0.06]">
                    <div className="text-[#71717A]">Bug Table</div>
                    <div className="mt-0.5 font-semibold text-[#EF4444]">Color-Coded</div>
                  </div>
                  <div className="rounded-lg bg-[#08090D] p-2.5 border border-white/[0.06]">
                    <div className="text-[#71717A]">Fix Guide</div>
                    <div className="mt-0.5 font-semibold text-[#10B981]">Step-by-Step</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  <span>Includes plain-English problem breakdown & remediation roadmap</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#71717A] px-1">
                <span>Generated automatically after every audit</span>
                <span className="text-[#FAFAFA] font-medium">Enterprise Ready</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Interactive Chapter Scrub Bar */}
      <div className="grid grid-cols-4 border-t border-white/[0.08] bg-[#08090D]">
        {SCENES.map((s, idx) => {
          const active = idx === sceneIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSceneIdx(idx);
                setPlaying(false);
              }}
              className={`relative px-3 py-2.5 text-left text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? "text-[#FAFAFA] bg-white/[0.04]"
                  : "text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="reel-progress"
                  className="absolute top-0 inset-x-0 h-[2px] bg-[#3B82F6]"
                />
              )}
              <span className="truncate block">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
