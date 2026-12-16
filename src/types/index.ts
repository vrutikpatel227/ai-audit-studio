export type SourceType =
  | "website_url"
  | "github"
  | "zip_upload"
  | "api_openapi"
  | "database";

export type AuditEnvironment = "production" | "staging" | "development";

export type AuditStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "partial";

export type ModuleStatus = "completed" | "running" | "pending" | "failed";

export type AuditModuleId =
  | "website"
  | "ui_ux"
  | "functional"
  | "performance"
  | "security"
  | "code_quality"
  | "seo"
  | "accessibility"
  | "api"
  | "database"
  | "compatibility"
  | "ai_analysis";

export type FindingSeverity = "critical" | "high" | "medium" | "low" | "info";

export type FindingStatus =
  | "open"
  | "acknowledged"
  | "in_progress"
  | "resolved"
  | "accepted_risk"
  | "false_positive";

export type ReportType =
  | "executive"
  | "technical"
  | "complete_enterprise";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  avatarInitials: string;
  createdAt: string;
  organizationId: string;
}

export interface ProjectConnection {
  id: string;
  type: SourceType;
  label: string;
  target: string;
  verified: boolean;
  lastSyncedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  environment: AuditEnvironment;
  healthScore: number;
  lastAuditAt: string;
  totalAudits: number;
  openCriticalFindings: number;
  connections: ProjectConnection[];
  tags: string[];
}

export interface AuditModuleResult {
  moduleId: AuditModuleId;
  name: string;
  status: ModuleStatus;
  score: number | null;
  durationSeconds: number;
  testsPassed: number;
  testsTotal: number;
  findingsCount: number;
  summary: string;
  engine: string;
}

export interface AuditSession {
  id: string;
  projectId: string;
  projectName: string;
  environment: AuditEnvironment;
  status: AuditStatus;
  progress: number;
  overallScore: number | null;
  startedAt: string;
  completedAt: string | null;
  triggeredBy: string;
  sources: SourceType[];
  modules: AuditModuleResult[];
  timeline: {
    time: string;
    event: string;
    status: "done" | "active" | "error";
  }[];
}

export interface Finding {
  id: string;
  auditId: string;
  projectId: string;
  projectName: string;
  title: string;
  severity: FindingSeverity;
  moduleId: AuditModuleId;
  moduleName: string;
  affectedResource: string;
  description: string;
  evidence: string;
  recommendation: string;
  status: FindingStatus;
  detectedAt: string;
  cwe?: string;
  cvss?: number;
}

export interface AuditReport {
  id: string;
  name: string;
  projectId: string;
  projectName: string;
  auditId: string;
  reportType: ReportType;
  generatedAt: string;
  fileStatus: "ready" | "generating";
  pageCount: number;
  fileSize: string;
  overallScore: number;
  criticalCount: number;
  highCount: number;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: "source_control" | "notifications" | "issue_tracking" | "infrastructure" | "api_database";
  description: string;
  connected: boolean;
  accountLabel?: string;
  lastSyncedAt?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Security Engineer" | "Developer" | "Viewer";
  status: "active" | "invited";
  joinedAt: string;
}

export interface BillingInvoice {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "pending";
  plan: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  type: "audit" | "finding" | "report" | "project" | "security";
}
