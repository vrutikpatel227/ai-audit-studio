import type {
  ActivityLog,
  AuditReport,
  AuditSession,
  BillingInvoice,
  Finding,
  IntegrationItem,
  Project,
  TeamMember,
  UserProfile,
} from "@/types";

export const INITIAL_USER: UserProfile = {
  id: "",
  fullName: "Account",
  email: "",
  role: "Owner",
  avatarInitials: "AC",
  createdAt: new Date().toISOString(),
  organizationId: "",
};

export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_AUDITS: AuditSession[] = [];
export const INITIAL_FINDINGS: Finding[] = [];
export const INITIAL_REPORTS: AuditReport[] = [];
export const INITIAL_TEAM: TeamMember[] = [];
export const INITIAL_INVOICES: BillingInvoice[] = [];
export const INITIAL_ACTIVITY: ActivityLog[] = [];

export const INITIAL_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "int_github",
    name: "GitHub Repositories",
    category: "source_control",
    description:
      "Import repositories and release branches for static AST, secret, and dependency auditing.",
    connected: false,
  },
  {
    id: "int_gitlab",
    name: "GitLab Repositories",
    category: "source_control",
    description:
      "Import GitLab projects and merge branches directly into isolated audit workers.",
    connected: false,
  },
  {
    id: "int_openapi",
    name: "OpenAPI / Swagger Importer",
    category: "api_database",
    description:
      "Import OpenAPI 3.0/3.1 JSON or YAML specs for automated API contract and auth boundary testing.",
    connected: false,
  },
  {
    id: "int_postgres",
    name: "PostgreSQL (Read-Only)",
    category: "api_database",
    description:
      "Import database schemas, indexes, and RLS policies via authorized read-only connections.",
    connected: false,
  },
];

export const AUDIT_TREND_DATA: {
  week: string;
  healthScore: number;
  critical: number;
  high: number;
  audits: number;
}[] = [];

export const PERFORMANCE_VITALS_DATA: {
  route: string;
  lcp: number;
  inp: number;
  cls: number;
  score: number;
}[] = [];
