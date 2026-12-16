"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Database,
  GitBranch,
  Globe,
  Play,
  ShieldCheck,
  UploadCloud,
  Webhook,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LiveScanOverlay } from "@/components/audit/live-scan-overlay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AUDIT_MODULES, SOURCE_TYPE_META } from "@/constants/modules";
import { useAppStore } from "@/features/store/app-store";
import type { AuditEnvironment, AuditModuleId, SourceType } from "@/types";

const STEPS = [
  "Select Project",
  "Connect Sources",
  "Select Audit Modules",
  "Select Environment",
  "Review Configuration",
  "Start Audit",
];

const SOURCE_LIST: {
  type: SourceType;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: "website_url", icon: Globe },
  { type: "github", icon: GitBranch },
  { type: "zip_upload", icon: UploadCloud },
  { type: "api_openapi", icon: Webhook },
  { type: "database", icon: Database },
];

export default function NewAuditPage() {
  const router = useRouter();
  const { projects, launchAudit } = useAppStore();

  const [step, setStep] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id ?? ""
  );
  const [selectedSources, setSelectedSources] = useState<SourceType[]>([
    "website_url",
    "github",
  ]);
  const [sourceValues, setSourceValues] = useState<Record<SourceType, string>>({
    website_url: "https://app.novapay.io",
    github: "novapay-org/novapay-core",
    zip_upload: "",
    api_openapi: "https://api.novapay.io/v2/openapi.json",
    database: "",
  });
  const [selectedModules, setSelectedModules] = useState<AuditModuleId[]>(
    AUDIT_MODULES.map((m) => m.id)
  );
  const [environment, setEnvironment] = useState<AuditEnvironment>("production");
  const [authorizedConfirm, setAuthorizedConfirm] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const toggleSource = (t: SourceType) => {
    setSelectedSources((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const toggleModule = (id: AuditModuleId) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const canNext = () => {
    if (step === 0) return Boolean(selectedProject);
    if (step === 1) {
      if (selectedSources.length === 0) return false;
      if (selectedSources.includes("zip_upload") && !zipFile) return false;
      return true;
    }
    if (step === 2) return selectedModules.length > 0;
    if (step === 4) return authorizedConfirm;
    return true;
  };

  const handleLaunch = async () => {
    if (!selectedProject) return;
    setLaunching(true);
    setLaunchError(null);
    try {
      const targetUrl =
        (selectedSources.includes("website_url") && sourceValues.website_url) ||
        (selectedSources.includes("api_openapi") && sourceValues.api_openapi) ||
        undefined;
      const session = await launchAudit({
        project: selectedProject,
        environment,
        sources: selectedSources,
        moduleIds: selectedModules,
        targetUrl,
        zipFile: selectedSources.includes("zip_upload") ? zipFile : null,
      });
      router.push(`/audits/live?id=${session.id}`);
    } catch (err) {
      setLaunchError(
        err instanceof Error ? err.message : "Failed to launch audit."
      );
    } finally {
      setLaunching(false);
    }
  };

  return (
    <AppShell
      title="New Audit"
      description="Configure target sources, select audit modules, and dispatch isolated test workers."
    >
      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {STEPS.map((label, idx) => {
          const active = idx === step;
          const done = idx < step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => idx <= step && setStep(idx)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                active
                  ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F8FAFC]"
                  : done
                  ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#4ADE80] cursor-pointer"
                  : "border-slate-800 bg-[#101827] text-[#64748B]"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                  active
                    ? "bg-[#3B82F6] text-white"
                    : done
                    ? "bg-[#22C55E] text-[#080D18]"
                    : "bg-[#172338] text-[#94A3B8]"
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <span className="truncate font-medium">{label}</span>
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Step {step + 1}: {STEPS[step]}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Select Project */}
          {step === 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {projects.map((p) => {
                const selected = p.id === selectedProjectId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setEnvironment(p.environment);
                    }}
                    className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#3B82F6] bg-[#172338]"
                        : "border-slate-800 bg-[#080D18]/70 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#F8FAFC]">
                        {p.name}
                      </span>
                      <Badge variant={selected ? "primary" : "default"}>
                        {p.environment}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-[#94A3B8]">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Step 2: Connect Sources */}
          {step === 1 && (
            <div className="space-y-3">
              {SOURCE_LIST.map(({ type, icon: Icon }) => {
                const meta = SOURCE_TYPE_META[type];
                const enabled = selectedSources.includes(type);
                return (
                  <div
                    key={type}
                    className={`rounded-xl border p-4 transition-colors ${
                      enabled
                        ? "border-[#3B82F6]/60 bg-[#172338]/60"
                        : "border-slate-800 bg-[#080D18]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => toggleSource(type)}
                          className="h-4 w-4 rounded border-slate-700 bg-[#080D18] text-[#3B82F6]"
                        />
                        <Icon className="h-4 w-4 text-[#3B82F6]" />
                        <div>
                          <div className="text-sm font-semibold text-[#F8FAFC]">
                            {meta.label}
                          </div>
                          <div className="text-xs text-[#94A3B8]">
                            {meta.description}
                          </div>
                        </div>
                      </label>
                    </div>
                    {enabled && type === "zip_upload" && (
                      <div className="mt-3 pl-7">
                        <label
                          htmlFor="zip-file-input"
                          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.16] bg-[#08090D] p-5 text-center hover:border-[#3B82F6]/60 transition-colors cursor-pointer"
                        >
                          <UploadCloud className="h-6 w-6 text-[#3B82F6] mb-2" />
                          {zipFile ? (
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-[#10B981]">
                                {zipFile.name} (
                                {(zipFile.size / (1024 * 1024)).toFixed(2)} MB)
                              </div>
                              <div className="text-[11px] text-[#A1A1AA]">
                                Click to choose a different .zip file
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="text-xs font-medium text-[#FAFAFA]">
                                Click to upload your .zip source archive
                              </div>
                              <div className="text-[11px] text-[#71717A]">
                                Max 25 MB • Unpacked safely in memory (never
                                executed)
                              </div>
                            </div>
                          )}
                          <input
                            id="zip-file-input"
                            type="file"
                            accept=".zip,application/zip"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0] ?? null;
                              setZipFile(f);
                              if (f) {
                                setSourceValues((prev) => ({
                                  ...prev,
                                  zip_upload: f.name,
                                }));
                              }
                            }}
                          />
                        </label>
                        {zipFile && (
                          <button
                            type="button"
                            onClick={() => {
                              setZipFile(null);
                              setSourceValues((prev) => ({
                                ...prev,
                                zip_upload: "",
                              }));
                            }}
                            className="mt-2 text-[11px] text-[#EF4444] hover:underline cursor-pointer"
                          >
                            Remove selected ZIP
                          </button>
                        )}
                      </div>
                    )}
                    {enabled && type !== "zip_upload" && (
                      <div className="mt-3 pl-7">
                        <Input
                          value={sourceValues[type]}
                          onChange={(e) =>
                            setSourceValues((prev) => ({
                              ...prev,
                              [type]: e.target.value,
                            }))
                          }
                          placeholder={meta.placeholder}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Step 3: Select Audit Modules */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#94A3B8]">
                  {selectedModules.length} of {AUDIT_MODULES.length} engines
                  selected
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setSelectedModules(AUDIT_MODULES.map((m) => m.id))
                    }
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setSelectedModules(["website", "security", "performance"])
                    }
                  >
                    Core Preset
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {AUDIT_MODULES.map((mod) => {
                  const checked = selectedModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        checked
                          ? "border-[#3B82F6] bg-[#172338]/80"
                          : "border-slate-800 bg-[#080D18]/70 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#F8FAFC]">
                          {mod.name}
                        </span>
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                              : "border-slate-600"
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-[#3B82F6]">
                        {mod.engine}
                      </div>
                      <p className="mt-1.5 text-xs text-[#94A3B8]">
                        {mod.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Environment */}
          {step === 3 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {(
                [
                  {
                    env: "production",
                    title: "Production",
                    desc: "Strictly non-destructive, rate-limited passive & safe active checks.",
                  },
                  {
                    env: "staging",
                    title: "Staging",
                    desc: "Full E2E functional journeys, API contract fuzzing, and load profiling.",
                  },
                  {
                    env: "development",
                    title: "Development",
                    desc: "Rapid pre-merge AST, dependency, and accessibility verification.",
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.env}
                  type="button"
                  onClick={() => setEnvironment(item.env)}
                  className={`rounded-xl border p-5 text-left transition-all cursor-pointer ${
                    environment === item.env
                      ? "border-[#3B82F6] bg-[#172338]"
                      : "border-slate-800 bg-[#080D18]/70 hover:border-slate-700"
                  }`}
                >
                  <div className="text-base font-semibold text-[#F8FAFC]">
                    {item.title}
                  </div>
                  <p className="mt-2 text-xs text-[#94A3B8] leading-relaxed">
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          )}

          {/* Step 5: Review */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-[#080D18]/80 p-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-[#94A3B8]">Project</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {selectedProject?.name}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-[#94A3B8]">Environment</span>
                  <Badge variant="primary" className="capitalize">
                    {environment}
                  </Badge>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-[#94A3B8]">Connected Sources</span>
                  <span className="text-[#F8FAFC]">
                    {selectedSources
                      .map((s) => SOURCE_TYPE_META[s].label)
                      .join(", ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Audit Modules</span>
                  <span className="font-semibold text-[#F8FAFC]">
                    {selectedModules.length} engines queued
                  </span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#172338]/40 p-4 text-xs text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={authorizedConfirm}
                  onChange={(e) => setAuthorizedConfirm(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-[#080D18] text-[#3B82F6]"
                />
                <span>
                  I confirm that I own or have explicit authorization to audit
                  the selected target(s). Scans run in safe, non-destructive mode.
                </span>
              </label>
            </div>
          )}

          {/* Step 6: Start Audit */}
          {step === 5 && (
            <div className="rounded-2xl border border-[#3B82F6]/30 bg-[#172338]/50 p-8 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B82F6]/20 text-[#3B82F6]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-[#F8FAFC]">
                Ready to Launch Audit Session
              </h3>
              <p className="mx-auto max-w-md text-sm text-[#94A3B8]">
                {selectedModules.length} audit modules will execute against{" "}
                <strong className="text-[#F8FAFC]">
                  {selectedProject?.name}
                </strong>{" "}
                ({environment}). In Phase 1, progress is simulated with mock
                worker telemetry.
              </p>
              {launchError && (
                <div className="mx-auto max-w-md rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#F87171]">
                  {launchError}
                </div>
              )}
              <Button size="lg" onClick={handleLaunch} disabled={launching}>
                <Play className="h-4 w-4" />
                {launching ? "Running Automated Audit..." : "Start Audit Now"}
              </Button>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                disabled={!canNext()}
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#22C55E]">
                <CheckCircle2 className="h-4 w-4" />
                Configuration verified
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <LiveScanOverlay
        open={launching}
        targetLabel={
          zipFile?.name ||
          sourceValues.website_url ||
          sourceValues.api_openapi ||
          selectedProject?.name ||
          "Selected Target"
        }
      />
    </AppShell>
  );
}
