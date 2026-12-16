"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Database,
  Edit3,
  FolderKanban,
  GitBranch,
  Globe,
  Play,
  Plus,
  Trash2,
  UploadCloud,
  Webhook,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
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
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/features/store/app-store";
import { formatDate, getScoreBadgeVariant } from "@/lib/utils";
import type { AuditEnvironment, Project, SourceType } from "@/types";

const SOURCE_ICONS: Record<SourceType, React.ComponentType<{ className?: string }>> = {
  website_url: Globe,
  github: GitBranch,
  zip_upload: UploadCloud,
  api_openapi: Webhook,
  database: Database,
};

export default function ProjectsPage() {
  const { projects, addProject, updateProject, deleteProject } = useAppStore();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Create / Edit Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState<AuditEnvironment>("production");
  const [tagsText, setTagsText] = useState("Next.js, TypeScript");
  const [sourceType, setSourceType] = useState<SourceType>("website_url");
  const [targetUrl, setTargetUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const openCreate = () => {
    setName("");
    setDescription("");
    setEnvironment("production");
    setTagsText("Next.js, API");
    setSourceType("website_url");
    setTargetUrl("");
    setFormError(null);
    setCreateOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setName(project.name);
    setDescription(project.description);
    setEnvironment(project.environment);
    setTagsText(project.tags.join(", "));
    setFormError(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError("Project name must be at least 2 characters.");
      return;
    }
    addProject({
      name: name.trim(),
      description: description.trim() || "Enterprise software audit target.",
      environment,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      primarySourceType: sourceType,
      primaryTarget: targetUrl.trim() || undefined,
    });
    setCreateOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (name.trim().length < 2) {
      setFormError("Project name must be at least 2 characters.");
      return;
    }
    updateProject(editingProject.id, {
      name: name.trim(),
      description: description.trim(),
      environment,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setEditingProject(null);
  };

  return (
    <AppShell
      title="Projects"
      description="Manage audited applications, target connections, and environment baselines."
      actions={
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create Project
        </Button>
      }
    >
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects configured"
          description="Create your first project to connect a website URL, GitHub repository, API spec, or database."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="flex flex-col justify-between hover:border-slate-700 transition-colors"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <Badge variant="default" className="capitalize">
                        {project.environment}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1.5">
                      {project.description}
                    </CardDescription>
                  </div>
                  <Badge
                    variant={
                      project.healthScore > 0
                        ? getScoreBadgeVariant(project.healthScore)
                        : "default"
                    }
                  >
                    {project.healthScore > 0
                      ? `Score ${project.healthScore}/100`
                      : "Pending Audit"}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#172338] px-2 py-0.5 text-[11px] font-medium text-[#94A3B8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-[#080D18]/70 p-3 space-y-2">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                    Connected Sources ({project.connections.length})
                  </div>
                  {project.connections.length === 0 ? (
                    <p className="text-xs text-[#64748B]">
                      No target connections attached yet.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {project.connections.map((conn) => {
                        const Icon = SOURCE_ICONS[conn.type];
                        return (
                          <div
                            key={conn.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="flex items-center gap-2 text-[#F8FAFC] truncate">
                              <Icon className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]" />
                              <span className="truncate font-mono text-[11px] text-[#94A3B8]">
                                {conn.target}
                              </span>
                            </span>
                            <Badge variant="success" className="text-[10px]">
                              Verified
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs text-[#94A3B8]">
                  <div className="flex items-center gap-4">
                    <span>
                      Audits:{" "}
                      <strong className="text-[#F8FAFC]">
                        {project.totalAudits}
                      </strong>
                    </span>
                    <span>
                      Critical:{" "}
                      <strong
                        className={
                          project.openCriticalFindings > 0
                            ? "text-[#EF4444]"
                            : "text-[#22C55E]"
                        }
                      >
                        {project.openCriticalFindings}
                      </strong>
                    </span>
                    <span className="hidden sm:inline">
                      Updated {formatDate(project.lastAuditAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(project)}
                      aria-label={`Edit ${project.name}`}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeletingProject(project)}
                      aria-label={`Delete ${project.name}`}
                      className="hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Link href={`/projects/${project.id}`}>
                      <Button variant="secondary" size="sm">
                        Overview
                      </Button>
                    </Link>
                    <Link href={`/audits/new?projectId=${project.id}`}>
                      <Button size="sm">
                        <Play className="h-3.5 w-3.5" />
                        Run Audit
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Project"
        description="Register a website, repository, API, or database target for auditing."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-2.5 text-xs text-[#F87171]">
              {formError}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Project Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Billing Portal"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Customer billing web app and REST API"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Environment
              </label>
              <select
                value={environment}
                onChange={(e) =>
                  setEnvironment(e.target.value as AuditEnvironment)
                }
                className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Primary Source Type
              </label>
              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value as SourceType)}
                className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="website_url">Website URL</option>
                <option value="github">GitHub Repo</option>
                <option value="api_openapi">API / OpenAPI</option>
                <option value="database">Database</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Primary Target (Optional)
            </label>
            <Input
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://app.example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Stack Tags (comma-separated)
            </label>
            <Input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Next.js, FastAPI, PostgreSQL"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        title="Edit Project"
        description="Update project metadata and default audit environment."
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-2.5 text-xs text-[#F87171]">
              {formError}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Project Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Environment
            </label>
            <select
              value={environment}
              onChange={(e) =>
                setEnvironment(e.target.value as AuditEnvironment)
              }
              className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Stack Tags
            </label>
            <Input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditingProject(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        title="Delete Project"
        description="This removes the project, its mock audit history, and associated findings from your workspace."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#94A3B8]">
            Are you sure you want to delete{" "}
            <strong className="text-[#F8FAFC]">{deletingProject?.name}</strong>{" "}
            ({deletingProject?.totalAudits ?? 0} audit(s) and all associated
            findings/reports) from the database?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeletingProject(null)}>
              Keep Project
            </Button>
            <Button
              variant="dangerSolid"
              onClick={async () => {
                if (deletingProject) await deleteProject(deletingProject.id);
                setDeletingProject(null);
              }}
            >
              Delete from Database
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
