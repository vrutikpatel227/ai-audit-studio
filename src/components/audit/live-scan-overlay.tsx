"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Radar } from "lucide-react";

const SCAN_STAGES = [
  "Connecting to target & verifying TLS/HTTPS...",
  "Inspecting security headers, CSP & CORS policies...",
  "Running burst rate-limit probe (HTTP 429 check)...",
  "Measuring TTFB latency, compression, SEO & WCAG...",
  "Normalizing findings & compiling Technical PDF Report...",
];

interface LiveScanOverlayProps {
  open: boolean;
  targetLabel: string;
}

export function LiveScanOverlay({ open, targetLabel }: LiveScanOverlayProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!open) {
      setStageIdx(0);
      setElapsedMs(0);
      return;
    }
    const stageTimer = setInterval(() => {
      setStageIdx((prev) =>
        prev < SCAN_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 1100);
    const clockTimer = setInterval(() => {
      setElapsedMs((prev) => prev + 100);
    }, 100);
    return () => {
      clearInterval(stageTimer);
      clearInterval(clockTimer);
    };
  }, [open]);

  if (!open) return null;

  const progress = Math.min(94, 18 + stageIdx * 19);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-lg rounded-2xl border border-white/[0.12] bg-[#0C0D12] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] space-y-6"
        >
          {/* Animated Radar Header */}
          <div className="flex items-center gap-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-[#3B82F6]/60"
              />
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3B82F6]/15 text-[#3B82F6]">
                <Radar className="h-5 w-5 animate-pulse" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                  Automated Audit Running
                </span>
                <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
                  {(elapsedMs / 1000).toFixed(1)}s
                </span>
              </div>
              <h3 className="mt-1 truncate text-base font-semibold text-[#FAFAFA]">
                {targetLabel}
              </h3>
            </div>
          </div>

          {/* Animated Progress Bar */}
          <div className="space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#13151D]">
              <motion.div
                initial={{ width: "12%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#06B6D4]"
              />
            </div>
          </div>

          {/* Step-by-Step Live Stage Checklist */}
          <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#08090D] p-4">
            {SCAN_STAGES.map((label, idx) => {
              const done = idx < stageIdx;
              const active = idx === stageIdx;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 text-xs transition-opacity ${
                    idx > stageIdx ? "opacity-35" : "opacity-100"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#3B82F6]" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-white/20" />
                  )}
                  <span
                    className={
                      active
                        ? "font-medium text-[#FAFAFA]"
                        : done
                        ? "text-[#A1A1AA]"
                        : "text-[#71717A]"
                    }
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
