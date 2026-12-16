import type { AuditModuleId, SourceType } from "@/types";

export interface AuditModuleDefinition {
  id: AuditModuleId;
  name: string;
  shortName: string;
  engine: string;
  description: string;
  category: "web" | "code" | "security" | "infra" | "ai";
}

export const AUDIT_MODULES: AuditModuleDefinition[] = [
  {
    id: "website",
    name: "Website Audit",
    shortName: "Website",
    engine: "Playwright Crawler",
    description: "Crawls routes, checks broken links, DNS/TLS, headers, and asset integrity.",
    category: "web",
  },
  {
    id: "ui_ux",
    name: "UI/UX Audit",
    shortName: "UI/UX",
    engine: "Playwright Visual",
    description: "Evaluates layout shifts, responsive breakpoints, contrast, and interaction flows.",
    category: "web",
  },
  {
    id: "functional",
    name: "Functional Testing",
    shortName: "Functional",
    engine: "Playwright E2E",
    description: "Executes automated user journeys, form submissions, auth flows, and state checks.",
    category: "web",
  },
  {
    id: "performance",
    name: "Performance Audit",
    shortName: "Performance",
    engine: "Lighthouse",
    description: "Measures Core Web Vitals (LCP, INP, CLS), TTFB, bundle sizes, and caching.",
    category: "web",
  },
  {
    id: "security",
    name: "Security Audit",
    shortName: "Security",
    engine: "OWASP ZAP + Semgrep + OSV",
    description: "Scans for OWASP Top 10, CVEs, secrets exposure, misconfigurations, and injection vectors.",
    category: "security",
  },
  {
    id: "code_quality",
    name: "Code Quality Audit",
    shortName: "Code Quality",
    engine: "Semgrep AST",
    description: "Analyzes cyclomatic complexity, dead code, anti-patterns, and dependency hygiene.",
    category: "code",
  },
  {
    id: "seo",
    name: "SEO Audit",
    shortName: "SEO",
    engine: "Lighthouse + Metadata",
    description: "Audits structured data, canonical tags, sitemap/robots, and crawlability.",
    category: "web",
  },
  {
    id: "accessibility",
    name: "Accessibility Audit",
    shortName: "Accessibility",
    engine: "axe-core",
    description: "Validates WCAG 2.2 AA compliance, ARIA landmarks, keyboard navigation, and focus.",
    category: "web",
  },
  {
    id: "api",
    name: "API Audit",
    shortName: "API",
    engine: "OpenAPI Contract + Fuzzer",
    description: "Validates OpenAPI schemas, auth enforcement, rate limits, and error contracts.",
    category: "infra",
  },
  {
    id: "database",
    name: "Database Audit",
    shortName: "Database",
    engine: "Schema & Query Analyzer",
    description: "Inspects indexing, N+1 patterns, RLS policies, permissions, and connection pooling.",
    category: "infra",
  },
  {
    id: "compatibility",
    name: "Compatibility Audit",
    shortName: "Compatibility",
    engine: "Cross-Browser Matrix",
    description: "Tests rendering and JS APIs across Chromium, Firefox, WebKit, and mobile viewports.",
    category: "web",
  },
  {
    id: "ai_analysis",
    name: "AI Analysis",
    shortName: "AI Insights",
    engine: "Hybrid LLM Synthesizer",
    description: "Correlates deterministic findings, prioritizes remediation, and drafts executive insights.",
    category: "ai",
  },
];

export const SOURCE_TYPE_META: Record<
  SourceType,
  { label: string; description: string; placeholder: string }
> = {
  website_url: {
    label: "Website URL",
    description: "Live production or staging web application URL",
    placeholder: "https://app.acme-fintech.io",
  },
  github: {
    label: "GitHub Repository",
    description: "Connected repository branch for static & dependency analysis",
    placeholder: "acme-corp/fintech-core-web",
  },
  zip_upload: {
    label: "ZIP Source Upload",
    description: "Isolated archive upload for offline source inspection",
    placeholder: "fintech-release-v4.2.0.zip",
  },
  api_openapi: {
    label: "API / OpenAPI Spec",
    description: "REST or OpenAPI 3.1 endpoint specification",
    placeholder: "https://api.acme-fintech.io/openapi.json",
  },
  database: {
    label: "Authorized Database",
    description: "Read-only schema & query telemetry connection",
    placeholder: "postgres://readonly@db.acme-fintech.internal:5432/core",
  },
};

export const PDF_REPORT_SECTIONS: string[] = [
  "1. Cover Page",
  "2. Executive Summary",
  "3. Project Information",
  "4. Audit Configuration",
  "5. Overall Health Score",
  "6. Module Scores",
  "7. Security Findings",
  "8. Performance Analysis",
  "9. Functional Testing",
  "10. Code Quality",
  "11. SEO",
  "12. Accessibility",
  "13. API Analysis",
  "14. Database Analysis",
  "15. Compatibility",
  "16. Evidence and Screenshots",
  "17. Recommendations",
  "18. Remediation Roadmap",
  "19. Testing Limitations",
  "20. Final Conclusion",
];
