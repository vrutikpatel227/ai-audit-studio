import type {
  ActivityLog,
  AuditEnvironment,
  AuditModuleId,
  AuditReport,
  AuditSession,
  Finding,
  FindingStatus,
  IntegrationItem,
  Project,
  ReportType,
  SourceType,
  TeamMember,
  UserProfile,
} from "@/types";
import { AUDIT_MODULES } from "@/constants/modules";
import {
  INITIAL_ACTIVITY,
  INITIAL_AUDITS,
  INITIAL_FINDINGS,
  INITIAL_INTEGRATIONS,
  INITIAL_INVOICES,
  INITIAL_PROJECTS,
  INITIAL_REPORTS,
  INITIAL_TEAM,
  INITIAL_USER,
} from "./mock-data";

/**
 * Clean service abstraction for Phase 1.
 * In Phase 2, these methods will be backed by FastAPI REST endpoints.
 */
export const mockApiService = {
  getInitialState() {
    return {
      user: INITIAL_USER,
      projects: INITIAL_PROJECTS,
      audits: INITIAL_AUDITS,
      findings: INITIAL_FINDINGS,
      reports: INITIAL_REPORTS,
      integrations: INITIAL_INTEGRATIONS,
      team: INITIAL_TEAM,
      invoices: INITIAL_INVOICES,
      activity: INITIAL_ACTIVITY,
    };
  },

  createProject(input: {
    name: string;
    description: string;
    environment: AuditEnvironment;
    tags: string[];
    primarySourceType?: SourceType;
    primaryTarget?: string;
  }): Project {
    const id = `prj_${Math.random().toString(36).slice(2, 9)}`;
    const now = new Date().toISOString();
    return {
      id,
      name: input.name,
      description: input.description,
      environment: input.environment,
      healthScore: 0,
      lastAuditAt: now,
      totalAudits: 0,
      openCriticalFindings: 0,
      tags: input.tags.length > 0 ? input.tags : ["Web App"],
      connections: input.primaryTarget
        ? [
            {
              id: `conn_${Math.random().toString(36).slice(2, 8)}`,
              type: input.primarySourceType ?? "website_url",
              label: "Primary Target",
              target: input.primaryTarget,
              verified: true,
              lastSyncedAt: now,
            },
          ]
        : [],
    };
  },

  createAuditSession(input: {
    project: Project;
    environment: AuditEnvironment;
    sources: SourceType[];
    moduleIds: AuditModuleId[];
    triggeredBy: string;
  }): AuditSession {
    const now = new Date().toISOString();
    const id = `AUD-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const modules = input.moduleIds.map((moduleId, idx) => {
      const def = AUDIT_MODULES.find((m) => m.id === moduleId)!;
      const isFirst = idx < 2;
      return {
        moduleId,
        name: def.name,
        status: isFirst ? ("running" as const) : ("pending" as const),
        score: null,
        durationSeconds: isFirst ? 12 : 0,
        testsPassed: isFirst ? 8 : 0,
        testsTotal: 40,
        findingsCount: 0,
        summary: isFirst
          ? `Executing ${def.engine} checks...`
          : "Queued in worker pool.",
        engine: def.engine,
      };
    });

    return {
      id,
      projectId: input.project.id,
      projectName: input.project.name,
      environment: input.environment,
      status: "running",
      progress: 14,
      overallScore: null,
      startedAt: now,
      completedAt: null,
      triggeredBy: input.triggeredBy,
      sources: input.sources,
      modules,
      timeline: [
        {
          time: new Date().toTimeString().slice(0, 8),
          event: `Audit session ${id} initialized for ${input.project.name}`,
          status: "done",
        },
        {
          time: new Date().toTimeString().slice(0, 8),
          event: `Dispatching ${input.moduleIds.length} audit modules to isolated workers`,
          status: "active",
        },
      ],
    };
  },

  generateReport(input: {
    project: Project;
    audit: AuditSession;
    reportType: ReportType;
  }): AuditReport {
    const id = `RPT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const typeLabel =
      input.reportType === "executive"
        ? "Executive Summary"
        : input.reportType === "technical"
        ? "Technical Audit Report"
        : "Complete Enterprise Report";

    return {
      id,
      name: `${input.project.name} — ${typeLabel}`,
      projectId: input.project.id,
      projectName: input.project.name,
      auditId: input.audit.id,
      reportType: input.reportType,
      generatedAt: new Date().toISOString(),
      fileStatus: "ready",
      pageCount:
        input.reportType === "executive"
          ? 12
          : input.reportType === "technical"
          ? 28
          : 44,
      fileSize:
        input.reportType === "executive"
          ? "1.5 MB"
          : input.reportType === "technical"
          ? "3.2 MB"
          : "4.9 MB",
      overallScore: input.audit.overallScore ?? 85,
      criticalCount: input.project.openCriticalFindings,
      highCount: 2,
    };
  },
};

export type AppStoreData = {
  user: UserProfile;
  projects: Project[];
  audits: AuditSession[];
  findings: Finding[];
  reports: AuditReport[];
  integrations: IntegrationItem[];
  team: TeamMember[];
  activity: ActivityLog[];
  organizationName: string;
  updateFindingStatus: (id: string, status: FindingStatus) => void;
};
