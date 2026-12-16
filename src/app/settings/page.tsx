"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Loader2,
  LogOut,
  Shield,
  Sliders,
  Trash2,
  User,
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
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/features/store/app-store";
import { formatDate } from "@/lib/utils";

type SettingsTab =
  | "profile"
  | "account"
  | "organization"
  | "preferences";

export default function SettingsPage() {
  const router = useRouter();
  const {
    user,
    organizationName,
    team,
    updateUserProfile,
    updateOrganizationName,
    logoutUser,
    deleteAccount,
  } = useAppStore();

  const [tab, setTab] = useState<SettingsTab>("profile");
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [orgInput, setOrgInput] = useState(organizationName);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Preferences state
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [defaultReportEdition, setDefaultReportEdition] = useState(
    "complete_enterprise"
  );

  // Account Deletion state (Mandatory Section 7 flow)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmChecked, setDeleteConfirmChecked] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteStep, setDeleteStep] = useState<
    "confirm" | "deleting" | "deleted"
  >("confirm");

  const showSaved = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 3500);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = fullName
      .trim()
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase() ?? "")
      .slice(0, 2)
      .join("");
    updateUserProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      avatarInitials: initials || user.avatarInitials,
    });
    showSaved("Profile settings updated.");
  };

  const handleOrgSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrganizationName(orgInput.trim() || organizationName);
    showSaved("Organization settings updated.");
  };

  const handleLogout = async () => {
    await logoutUser();
    router.push("/login");
  };

  const startAccountDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteConfirmChecked || deletePassword.length < 4) return;
    setDeleteError(null);
    setDeleteStep("deleting");
    try {
      await deleteAccount(deletePassword);
      setDeleteStep("deleted");
      setTimeout(() => {
        router.push("/");
      }, 1200);
    } catch (err) {
      setDeleteStep("confirm");
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete account."
      );
    }
  };

  const TABS: {
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "profile", label: "Profile", icon: User },
    { id: "account", label: "Account & Security", icon: Shield },
    { id: "organization", label: "Organization", icon: Building2 },
    { id: "preferences", label: "Preferences", icon: Sliders },
  ];

  return (
    <AppShell
      title="Settings"
      description="Manage your profile, security sessions, organization settings, and account lifecycle."
    >
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-xs text-[#4ADE80]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#3B82F6] text-white"
                  : "bg-[#101827] text-[#94A3B8] border border-slate-800 hover:text-[#F8FAFC]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Profile Settings */}
      {tab === "profile" && (
        <Card>
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Personal identity and workspace attribution details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSave} className="space-y-5 max-w-xl">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3B82F6]/20 text-lg font-bold text-[#60A5FA] border border-[#3B82F6]/30">
                  {user.avatarInitials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#F8FAFC]">
                    {user.fullName}
                  </div>
                  <div className="text-xs text-[#94A3B8]">
                    Member since {formatDate(user.createdAt)}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Button type="submit">Save Profile</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Account & Security Settings + Account Deletion */}
      {tab === "account" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Passwords are verified and hashed with Argon2id in Phase 2
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Current Password
                </label>
                <Input type="password" placeholder="••••••••••••" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  New Password
                </label>
                <Input type="password" placeholder="Minimum 10 characters" />
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  showSaved("Password update simulated in Phase 1.")
                }
              >
                Update Password
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Sessions</CardTitle>
              <CardDescription>
                Manage authenticated browser sessions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18]/70 p-4">
                <div>
                  <div className="text-sm font-medium text-[#F8FAFC]">
                    Windows • Current Browser Session
                  </div>
                  <div className="text-xs text-[#94A3B8]">
                    Active now • Phase 1 Mock Session
                  </div>
                </div>
                <Badge variant="success">Current</Badge>
              </div>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out of Session
              </Button>
            </CardContent>
          </Card>

          {/* Mandatory Section 7: Delete Account */}
          <Card className="border-[#EF4444]/40 bg-[#EF4444]/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#F87171]">
                <AlertTriangle className="h-5 w-5" />
                Delete Account
              </CardTitle>
              <CardDescription>
                Permanently delete your user account, personal projects, audit
                history, findings, reports, and active sessions. This action
                cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="dangerSolid"
                onClick={() => {
                  setDeletePassword("");
                  setDeleteConfirmChecked(false);
                  setDeleteStep("confirm");
                  setDeleteModalOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Organization Settings */}
      {tab === "organization" && (
        <Card>
          <CardHeader>
            <CardTitle>Organization Settings</CardTitle>
            <CardDescription>
              Tenant identity and {team.length} active/invited members
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 max-w-xl">
            <form onSubmit={handleOrgSave} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                  Organization Name
                </label>
                <Input
                  value={orgInput}
                  onChange={(e) => setOrgInput(e.target.value)}
                  required
                />
              </div>
              <Button type="submit">Update Organization</Button>
            </form>
            <div className="pt-2 border-t border-slate-800">
              <Link href="/team">
                <Button variant="secondary" size="sm">
                  Manage Members, Roles & Permissions
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preferences */}
      {tab === "preferences" && (
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>
              Theme, notification routing, and default PDF report settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 max-w-xl text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18]/70 p-4">
              <div>
                <div className="font-medium text-[#F8FAFC]">Interface Theme</div>
                <div className="text-xs text-[#94A3B8]">
                  Enterprise Dark (#080D18) is enforced for high-contrast telemetry
                </div>
              </div>
              <Badge variant="primary">Enterprise Dark</Badge>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18]/70 p-4 cursor-pointer">
              <div>
                <div className="font-medium text-[#F8FAFC]">
                  Audit Completion Emails
                </div>
                <div className="text-xs text-[#94A3B8]">
                  Receive summary notifications when scheduled audits finish
                </div>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-[#080D18] text-[#3B82F6]"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080D18]/70 p-4 cursor-pointer">
              <div>
                <div className="font-medium text-[#F8FAFC]">
                  Critical-Only Escalations
                </div>
                <div className="text-xs text-[#94A3B8]">
                  Only page Slack/email channels on Critical severity findings
                </div>
              </div>
              <input
                type="checkbox"
                checked={criticalOnly}
                onChange={(e) => setCriticalOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-[#080D18] text-[#3B82F6]"
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Default PDF Report Edition
              </label>
              <select
                value={defaultReportEdition}
                onChange={(e) => setDefaultReportEdition(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC]"
              >
                <option value="executive">Executive Report</option>
                <option value="technical">Technical Report</option>
                <option value="complete_enterprise">
                  Complete Enterprise Report
                </option>
              </select>
            </div>

            <Button onClick={() => showSaved("Preferences saved.")}>
              Save Preferences
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Account Deletion Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() =>
          deleteStep === "confirm" && setDeleteModalOpen(false)
        }
        title="Permanently Delete Account"
        description="This action is irreversible. All personal projects, audit history, findings, PDF reports, and integration tokens will be permanently removed."
      >
        {deleteStep === "confirm" && (
          <form onSubmit={startAccountDeletion} className="space-y-4">
            <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-xs text-[#F87171] space-y-1">
              <p className="font-semibold">Warning: Permanent Data Removal</p>
              <p>
                Once deleted, your account and associated personal records cannot
                be recovered.
              </p>
            </div>

            {deleteError && (
              <div className="rounded-lg border border-[#EF4444]/50 bg-[#EF4444]/15 p-3 text-xs text-[#F87171]">
                {deleteError}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Confirm Your Password
              </label>
              <Input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter your password to confirm"
                required
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#94A3B8] cursor-pointer">
              <input
                type="checkbox"
                checked={deleteConfirmChecked}
                onChange={(e) => setDeleteConfirmChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-[#080D18] text-[#EF4444]"
              />
              <span>
                I understand that account deletion is permanent and authorize
                cascading removal of my personal workspace data.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="dangerSolid"
                disabled={!deleteConfirmChecked || deletePassword.length < 4}
              >
                Permanently Delete Account
              </Button>
            </div>
          </form>
        )}

        {deleteStep === "deleting" && (
          <div className="py-8 text-center space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#EF4444]" />
            <div className="text-sm font-semibold text-[#F8FAFC]">
              Deleting account & revoking active sessions...
            </div>
            <p className="text-xs text-[#94A3B8]">
              Simulating cascading cleanup of personal projects and reports.
            </p>
          </div>
        )}

        {deleteStep === "deleted" && (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#22C55E]" />
            <div className="text-sm font-semibold text-[#F8FAFC]">
              Account Deleted Successfully
            </div>
            <p className="text-xs text-[#94A3B8]">
              Redirecting you to the public homepage...
            </p>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
