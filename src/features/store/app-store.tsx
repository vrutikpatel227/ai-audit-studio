"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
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
import { mockApiService } from "@/services/mock/mock-service";
import {
  apiDownloadBlob,
  apiFetchBlobUrl,
  apiRequest,
  apiUploadForm,
  getAuthToken,
  setAuthToken,
} from "@/services/api/client";

export interface AuditCompareResult {
  base: AuditSession;
  target: AuditSession;
  overallDelta: number | null;
  moduleDiffs: {
    moduleId: string;
    name: string;
    baseScore: number | null;
    targetScore: number | null;
    delta: number | null;
  }[];
}

interface AppStoreContextValue {
  user: UserProfile;
  organizationName: string;
  projects: Project[];
  audits: AuditSession[];
  findings: Finding[];
  reports: AuditReport[];
  integrations: IntegrationItem[];
  team: TeamMember[];
  activity: ActivityLog[];
  isAuthenticated: boolean;
  backendConnected: boolean;
  setAuthenticated: (val: boolean) => void;
  loginUser: (email: string, password: string) => Promise<void>;
  registerUser: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<void>;
  logoutUser: () => Promise<void>;
  deleteAccount: (password: string) => Promise<{
    deletedCounts?: Record<string, number>;
  }>;
  updateUserProfile: (
    updates: Partial<UserProfile> & { organizationName?: string }
  ) => Promise<void>;
  updateOrganizationName: (name: string) => Promise<void>;
  addProject: (input: {
    name: string;
    description: string;
    environment: AuditEnvironment;
    tags: string[];
    primarySourceType?: SourceType;
    primaryTarget?: string;
  }) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  launchAudit: (input: {
    project: Project;
    environment: AuditEnvironment;
    sources: SourceType[];
    moduleIds: AuditModuleId[];
    targetUrl?: string;
    zipFile?: File | null;
  }) => Promise<AuditSession>;
  advanceAuditSimulation: (auditId: string) => Promise<void>;
  deleteAudit: (auditId: string) => Promise<void>;
  compareAudits: (
    baseId: string,
    targetId: string
  ) => Promise<AuditCompareResult>;
  exportAuditJson: (auditId: string) => Promise<void>;
  updateFindingStatus: (id: string, status: FindingStatus) => Promise<void>;
  createReport: (input: {
    project: Project;
    audit: AuditSession;
    reportType: ReportType;
  }) => Promise<AuditReport>;
  deleteReport: (reportId: string) => Promise<void>;
  downloadReportPdf: (report: AuditReport) => Promise<void>;
  getReportPdfUrl: (report: AuditReport) => Promise<string | null>;
  toggleIntegration: (id: string, accountLabel?: string) => void;
  inviteTeamMember: (email: string, role: TeamMember["role"]) => void;
  resetDemoAccount: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const initial = mockApiService.getInitialState();
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [organizationName, setOrganizationName] = useState("Workspace");
  const [projects, setProjects] = useState<Project[]>([]);
  const [audits, setAudits] = useState<AuditSession[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(
    initial.integrations
  );
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [isAuthenticated, setAuthenticated] = useState<boolean>(false);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const loadWorkspaceFromBackend = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const data = await apiRequest<{
        user: UserProfile & { organizationName?: string };
        projects: Project[];
        audits: AuditSession[];
        findings: Finding[];
        reports: AuditReport[];
        activity: ActivityLog[];
      }>("/workspace");
      setUser(data.user);
      if (data.user.organizationName) {
        setOrganizationName(data.user.organizationName);
      }
      setProjects(data.projects);
      setAudits(data.audits);
      setFindings(data.findings);
      setReports(data.reports);
      setActivity(data.activity);
      setAuthenticated(true);
      setBackendConnected(true);
    } catch {
      setAuthToken(null);
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceFromBackend();
  }, [loadWorkspaceFromBackend]);

  const loginUser = async (email: string, password: string) => {
    const res = await apiRequest<{
      accessToken: string;
      user: UserProfile & { organizationName?: string };
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.accessToken);
    await loadWorkspaceFromBackend();
  };

  const registerUser = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    const res = await apiRequest<{
      accessToken: string;
      user: UserProfile & { organizationName?: string };
    }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ full_name: fullName, email, password }),
    });
    setAuthToken(res.accessToken);
    await loadWorkspaceFromBackend();
  };

  const logoutUser = async () => {
    if (getAuthToken()) {
      try {
        await apiRequest("/auth/logout", { method: "POST" });
      } catch {
        // ignore if already expired
      }
    }
    setAuthToken(null);
    setAuthenticated(false);
    setBackendConnected(false);
  };

  const deleteAccount = async (password: string) => {
    if (getAuthToken()) {
      const res = await apiRequest<{
        deleted: boolean;
        deletedCounts?: Record<string, number>;
      }>("/account", {
        method: "DELETE",
        body: JSON.stringify({
          password,
          confirm_permanent_deletion: true,
        }),
      });
      setAuthToken(null);
      resetDemoAccount();
      return { deletedCounts: res.deletedCounts };
    }
    resetDemoAccount();
    return {};
  };

  const updateUserProfile: AppStoreContextValue["updateUserProfile"] = async (
    updates
  ) => {
    if (getAuthToken()) {
      const res = await apiRequest<{
        user: UserProfile & { organizationName?: string };
      }>("/account/profile", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: updates.fullName,
          email: updates.email,
          organization_name: updates.organizationName,
        }),
      });
      setUser(res.user);
      if (res.user.organizationName) {
        setOrganizationName(res.user.organizationName);
      }
      return;
    }
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const updateOrganizationName = async (name: string) => {
    if (getAuthToken()) {
      await updateUserProfile({ organizationName: name });
      return;
    }
    setOrganizationName(name);
  };

  const addProject: AppStoreContextValue["addProject"] = async (input) => {
    if (getAuthToken()) {
      const created = await apiRequest<Project>("/projects", {
        method: "POST",
        body: JSON.stringify({
          name: input.name,
          description: input.description,
          environment: input.environment,
          tags: input.tags,
          primary_source_type: input.primarySourceType,
          primary_target: input.primaryTarget,
        }),
      });
      setProjects((prev) => [created, ...prev]);
      return created;
    }
    const created = mockApiService.createProject(input);
    setProjects((prev) => [created, ...prev]);
    return created;
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (getAuthToken()) {
      const updated = await apiRequest<Project>(`/projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: updates.name,
          description: updates.description,
          environment: updates.environment,
          tags: updates.tags,
        }),
      });
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteProject = async (id: string) => {
    if (getAuthToken()) {
      await apiRequest(`/projects/${id}`, { method: "DELETE" });
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setAudits((prev) => prev.filter((a) => a.projectId !== id));
    setFindings((prev) => prev.filter((f) => f.projectId !== id));
    setReports((prev) => prev.filter((r) => r.projectId !== id));
  };

  const launchAudit: AppStoreContextValue["launchAudit"] = async (input) => {
    if (getAuthToken()) {
      if (input.zipFile) {
        const fd = new FormData();
        fd.append("project_id", input.project.id);
        fd.append("environment", input.environment);
        fd.append("module_ids", input.moduleIds.join(","));
        fd.append("file", input.zipFile);
        const created = await apiUploadForm<AuditSession>(
          "/audits/upload-zip",
          fd
        );
        await loadWorkspaceFromBackend();
        return created;
      }

      const created = await apiRequest<AuditSession>("/audits", {
        method: "POST",
        body: JSON.stringify({
          project_id: input.project.id,
          environment: input.environment,
          sources: input.sources,
          module_ids: input.moduleIds,
          target_url: input.targetUrl,
        }),
      });
      await loadWorkspaceFromBackend();
      return created;
    }

    const session = mockApiService.createAuditSession({
      ...input,
      triggeredBy: user.fullName,
    });
    setAudits((prev) => [session, ...prev]);
    return session;
  };

  const advanceAuditSimulation = async (auditId: string) => {
    if (getAuthToken()) {
      const updated = await apiRequest<AuditSession>(
        `/audits/${auditId}/advance`,
        { method: "POST" }
      );
      setAudits((prev) =>
        prev.map((a) => (a.id === auditId ? updated : a))
      );
      if (updated.overallScore !== null) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === updated.projectId
              ? { ...p, healthScore: updated.overallScore ?? p.healthScore }
              : p
          )
        );
      }
      return;
    }

    setAudits((prev) =>
      prev.map((audit) => {
        if (audit.id !== auditId || audit.status === "completed") return audit;
        const nextModules = audit.modules.map((m) => ({ ...m }));
        const runningIdx = nextModules.findIndex((m) => m.status === "running");
        if (runningIdx !== -1) {
          nextModules[runningIdx] = {
            ...nextModules[runningIdx],
            status: "completed",
            score: 82 + ((runningIdx * 3) % 14),
            durationSeconds: 45 + runningIdx * 12,
            testsPassed: nextModules[runningIdx].testsTotal - 1,
            summary: `${nextModules[runningIdx].name} completed via ${nextModules[runningIdx].engine}.`,
          };
        }
        const nextPendingIdx = nextModules.findIndex(
          (m) => m.status === "pending"
        );
        if (nextPendingIdx !== -1) {
          nextModules[nextPendingIdx] = {
            ...nextModules[nextPendingIdx],
            status: "running",
            testsPassed: Math.floor(nextModules[nextPendingIdx].testsTotal / 2),
            summary: `Executing ${nextModules[nextPendingIdx].engine} checks...`,
          };
        }
        const completedCount = nextModules.filter(
          (m) => m.status === "completed"
        ).length;
        const progress = Math.round(
          (completedCount / Math.max(1, nextModules.length)) * 100
        );
        const isDone = completedCount === nextModules.length;
        const avgScore = isDone
          ? Math.round(
              nextModules.reduce((acc, m) => acc + (m.score ?? 85), 0) /
                nextModules.length
            )
          : null;
        return {
          ...audit,
          modules: nextModules,
          progress,
          status: isDone ? "completed" : "running",
          overallScore: avgScore,
          completedAt: isDone ? new Date().toISOString() : null,
        };
      })
    );
  };

  const deleteAudit = async (auditId: string) => {
    if (getAuthToken()) {
      await apiRequest(`/audits/${auditId}`, { method: "DELETE" });
    }
    setAudits((prev) => prev.filter((a) => a.id !== auditId));
    setFindings((prev) => prev.filter((f) => f.auditId !== auditId));
    setReports((prev) => prev.filter((r) => r.auditId !== auditId));
  };

  const compareAudits = async (
    baseId: string,
    targetId: string
  ): Promise<AuditCompareResult> => {
    if (getAuthToken()) {
      return apiRequest<AuditCompareResult>(
        `/audits/compare?base_id=${encodeURIComponent(baseId)}&target_id=${encodeURIComponent(targetId)}`
      );
    }
    const base = audits.find((a) => a.id === baseId)!;
    const target = audits.find((a) => a.id === targetId)!;
    const baseMap = new Map(base.modules.map((m) => [m.moduleId, m]));
    const targetMap = new Map(target.modules.map((m) => [m.moduleId, m]));
    const keys = Array.from(new Set([...baseMap.keys(), ...targetMap.keys()]));
    const moduleDiffs = keys.map((k) => {
      const b = baseMap.get(k);
      const t = targetMap.get(k);
      const bScore = b?.score ?? null;
      const tScore = t?.score ?? null;
      return {
        moduleId: k,
        name: t?.name ?? b?.name ?? k,
        baseScore: bScore,
        targetScore: tScore,
        delta:
          bScore !== null && tScore !== null ? tScore - bScore : null,
      };
    });
    return {
      base,
      target,
      overallDelta:
        target.overallScore !== null && base.overallScore !== null
          ? target.overallScore - base.overallScore
          : null,
      moduleDiffs,
    };
  };

  const exportAuditJson = async (auditId: string) => {
    if (getAuthToken()) {
      await apiDownloadBlob(
        `/audits/${auditId}/export`,
        `${auditId}-telemetry.json`
      );
    }
  };

  const updateFindingStatus = async (id: string, status: FindingStatus) => {
    if (getAuthToken()) {
      const updated = await apiRequest<Finding>(`/findings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setFindings((prev) => prev.map((f) => (f.id === id ? updated : f)));
      return;
    }
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f))
    );
  };

  const createReport: AppStoreContextValue["createReport"] = async (input) => {
    if (getAuthToken()) {
      const created = await apiRequest<AuditReport>("/reports", {
        method: "POST",
        body: JSON.stringify({
          project_id: input.project.id,
          audit_id: input.audit.id,
          report_type: input.reportType,
        }),
      });
      setReports((prev) => [created, ...prev]);
      return created;
    }
    const report = mockApiService.generateReport(input);
    setReports((prev) => [report, ...prev]);
    return report;
  };

  const deleteReport = async (reportId: string) => {
    if (getAuthToken()) {
      await apiRequest(`/reports/${reportId}`, { method: "DELETE" });
    }
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const downloadReportPdf = async (report: AuditReport) => {
    if (getAuthToken()) {
      await apiDownloadBlob(
        `/reports/${report.id}/download`,
        `${report.id}.pdf`
      );
    }
  };

  const getReportPdfUrl = async (
    report: AuditReport
  ): Promise<string | null> => {
    if (getAuthToken()) {
      return apiFetchBlobUrl(`/reports/${report.id}/download?inline=true`);
    }
    return null;
  };

  const toggleIntegration = (id: string, accountLabel?: string) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              connected: !item.connected,
              accountLabel: !item.connected
                ? accountLabel || "Connected Workspace"
                : undefined,
              lastSyncedAt: !item.connected
                ? new Date().toISOString()
                : undefined,
            }
          : item
      )
    );
  };

  const inviteTeamMember = (email: string, role: TeamMember["role"]) => {
    const namePart = email.split("@")[0].replace(/[._-]/g, " ");
    const formattedName = namePart
      .split(" ")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");
    setTeam((prev) => [
      ...prev,
      {
        id: `mem_${Date.now()}`,
        name: formattedName || "Invited Member",
        email,
        role,
        status: "invited",
        joinedAt: new Date().toISOString(),
      },
    ]);
  };

  const resetDemoAccount = () => {
    const fresh = mockApiService.getInitialState();
    setUser(fresh.user);
    setProjects(fresh.projects);
    setAudits(fresh.audits);
    setFindings(fresh.findings);
    setReports(fresh.reports);
    setIntegrations(fresh.integrations);
    setTeam(fresh.team);
    setActivity(fresh.activity);
    setAuthenticated(false);
    setBackendConnected(false);
  };

  return (
    <AppStoreContext.Provider
      value={{
        user,
        organizationName,
        projects,
        audits,
        findings,
        reports,
        integrations,
        team,
        activity,
        isAuthenticated,
        backendConnected,
        setAuthenticated,
        loginUser,
        registerUser,
        logoutUser,
        deleteAccount,
        updateUserProfile,
        updateOrganizationName,
        addProject,
        updateProject,
        deleteProject,
        launchAudit,
        advanceAuditSimulation,
        deleteAudit,
        compareAudits,
        exportAuditJson,
        updateFindingStatus,
        createReport,
        deleteReport,
        downloadReportPdf,
        getReportPdfUrl,
        toggleIntegration,
        inviteTeamMember,
        resetDemoAccount,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within AppStoreProvider");
  }
  return ctx;
}
