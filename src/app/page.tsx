import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Code2,
  Database,
  FileCheck2,
  Globe,
  History,
  Layers,
  Lock,
  Play,
  Radar,
  Shield,
  Sparkles,
  Webhook,
  Zap,
} from "lucide-react";
import { PublicNavbar } from "@/components/marketing/public-navbar";
import { AnimatedAuditReel } from "@/components/marketing/animated-audit-reel";
import { PdfReportPreview } from "@/components/marketing/pdf-report-preview";
import { PublicFooter } from "@/components/marketing/public-footer";
import { Button } from "@/components/ui/button";
import { MotionFade, MotionInView } from "@/components/ui/motion";
import { AUDIT_MODULES } from "@/constants/modules";

const PLATFORM_CAPABILITIES = [
  {
    icon: Globe,
    title: "Website Analysis",
    description:
      "Deep route crawling, TLS/SSL verification, security headers, and broken asset detection.",
  },
  {
    icon: Code2,
    title: "Code Intelligence",
    description:
      "Static AST scanning across GitHub repositories and uploaded archives for anti-patterns and debt.",
  },
  {
    icon: Shield,
    title: "Security Testing",
    description:
      "Rate-limit burst probing, CORS checks, OWASP ZAP, Semgrep, and OSV vulnerability detection.",
  },
  {
    icon: Zap,
    title: "Performance Auditing",
    description:
      "Server TTFB latency, Gzip/Brotli compression, and Lighthouse Core Web Vitals profiling.",
  },
  {
    icon: Play,
    title: "Functional Testing",
    description:
      "Automated Playwright E2E journeys verifying auth flows, forms, and critical user paths.",
  },
  {
    icon: Webhook,
    title: "API Analysis",
    description:
      "OpenAPI contract validation, authorization boundary checks, and rate-limit verification.",
  },
  {
    icon: Database,
    title: "Database Analysis",
    description:
      "Read-only schema inspection, missing index detection, query plans, and RLS verification.",
  },
  {
    icon: Bot,
    title: "AI-Powered Insights",
    description:
      "Provider-independent AI synthesis correlating deterministic findings into actionable fixes.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Connect your software",
    description:
      "Submit a Website URL, GitHub repository, ZIP archive, OpenAPI spec, or authorized read-only database.",
  },
  {
    step: "02",
    title: "Select audit modules",
    description:
      "Choose from 12 specialized deterministic and AI-assisted engines tailored to your environment.",
  },
  {
    step: "03",
    title: "Run live automated tests",
    description:
      "Isolated engines test security headers, burst rate-limits, latency, SEO, and accessibility.",
  },
  {
    step: "04",
    title: "Download technical report",
    description:
      "Export or view a structured PDF with color-coded bug tables, plain-English explanations, and fixes.",
  },
];

const WHY_POINTS = [
  {
    icon: Layers,
    title: "Multiple Audit Engines",
    description:
      "Playwright, Lighthouse, axe-core, OWASP ZAP, Semgrep, and live HTTP probes unified in one pipeline.",
  },
  {
    icon: FileCheck2,
    title: "Evidence-Based Findings",
    description:
      "Every finding includes reproducible HTTP traces, burst logs, or query plans—never guesswork.",
  },
  {
    icon: Sparkles,
    title: "Plain-English Explanations",
    description:
      "Clear summaries that explain exactly what is broken and how to fix it without jargon.",
  },
  {
    icon: Lock,
    title: "Technical Recommendations",
    description:
      "Concrete code patches, SQL index statements, and header configurations ready for engineering.",
  },
  {
    icon: History,
    title: "Regression Comparisons",
    description:
      "Compare any two audit runs side by side to track health score gains and regressions.",
  },
  {
    icon: Radar,
    title: "Comprehensive PDF Deliverables",
    description:
      "Automatically compiled PDF reports with module score tables and severity-sorted bug tables.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#050507] text-[#FAFAFA]">
      <PublicNavbar />

      {/* Asymmetric Split Hero with Video-Style Animated Product Reel */}
      <section className="relative overflow-hidden bg-dot-matrix border-b border-white/[0.08] pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3B82F6]/[0.07] via-transparent to-[#050507]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <MotionFade className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#0C0D12] px-3.5 py-1 text-xs font-medium text-[#A1A1AA]">
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                Enterprise Website & Software Auditing
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-[#FAFAFA] sm:text-5xl lg:text-[54px] leading-[1.06]">
                Your Software.{" "}
                <span className="bg-gradient-to-r from-[#FAFAFA] via-[#93C5FD] to-[#3B82F6] bg-clip-text text-transparent">
                  Fully Audited.
                </span>{" "}
                Clearly Understood.
              </h1>

              <p className="max-w-xl text-base text-[#A1A1AA] leading-relaxed">
                Analyze websites, source code, APIs and databases with
                automated security, performance, and quality testing. Get
                crystal-clear bug tables and comprehensive PDF reports.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto">
                    Start Your Audit
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Open Live Workspace
                  </Button>
                </Link>
              </div>
            </MotionFade>

            <MotionFade delay={0.12} className="lg:col-span-6">
              <AnimatedAuditReel />
            </MotionFade>
          </div>
        </div>
      </section>

      {/* Platform Overview */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionInView className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              Platform Capabilities
            </span>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
              Full-Stack Software Intelligence in One Workspace
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              Eight core auditing pillars designed for developers, agencies, and
              enterprise security teams.
            </p>
          </MotionInView>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <MotionInView key={cap.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-white/[0.08] bg-[#0C0D12] surface-sheen p-6 hover:border-white/[0.16] transition-all duration-200">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#13151D] border border-white/[0.08] text-[#FAFAFA]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">
                      {cap.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#A1A1AA] leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                </MotionInView>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-white/[0.08] bg-[#08090D] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionInView className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              Workflow
            </span>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
              From Target URL to Verified PDF in 4 Steps
            </h2>
          </MotionInView>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => (
              <MotionInView key={item.step} delay={idx * 0.06}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-6">
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#13151D] border border-white/[0.1] font-mono text-xs font-semibold text-[#FAFAFA]">
                    {item.step}
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#A1A1AA] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </MotionInView>
            ))}
          </div>
        </div>
      </section>

      {/* Audit Capabilities (12 Engines) */}
      <section id="capabilities" className="border-t border-white/[0.08] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <MotionInView className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
                12 Specialized Engines
              </span>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
                Comprehensive Audit Capabilities
              </h2>
            </MotionInView>
            <Link href="/audits/new">
              <Button variant="secondary" size="sm">
                Configure an Audit
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIT_MODULES.map((mod, idx) => (
              <MotionInView key={mod.id} delay={(idx % 6) * 0.03}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-5 hover:border-white/[0.16] transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#FAFAFA]">
                      {mod.name}
                    </h3>
                    <span className="rounded-full bg-[#13151D] px-2.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] border border-white/[0.08]">
                      {mod.engine}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-[#A1A1AA] leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </MotionInView>
            ))}
          </div>
        </div>
      </section>

      {/* PDF Report Preview */}
      <section className="border-t border-white/[0.08] bg-[#08090D] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PdfReportPreview />
        </div>
      </section>

      {/* Why AI Audit Studio */}
      <section className="border-t border-white/[0.08] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionInView className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              Engineering Rigor
            </span>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
              Why Teams Choose AI Audit Studio
            </h2>
          </MotionInView>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_POINTS.map((point, idx) => {
              const Icon = point.icon;
              return (
                <MotionInView key={point.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-6">
                    <Icon className="h-5 w-5 text-[#3B82F6]" />
                    <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#A1A1AA] leading-relaxed">
                      {point.description}
                    </p>
                  </div>
                </MotionInView>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/[0.08] py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <MotionInView className="rounded-3xl border border-white/[0.1] bg-[#0C0D12] surface-sheen px-6 py-14 sm:px-12">
            <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
              Know Your Software Before Problems Find You.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#A1A1AA]">
              Launch your first automated audit across websites, repositories,
              APIs, and databases in minutes.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg">
                  Start Auditing
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary" size="lg">
                  Open Workspace Demo
                </Button>
              </Link>
            </div>
          </MotionInView>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
