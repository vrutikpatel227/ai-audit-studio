"use client";

import React, { useState } from "react";
import { Mail, Plus, Shield, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/features/store/app-store";
import { formatDate } from "@/lib/utils";
import type { TeamMember } from "@/types";

export default function TeamPage() {
  const { team, inviteTeamMember } = useAppStore();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMember["role"]>("Developer");

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    inviteTeamMember(email.trim(), role);
    setEmail("");
    setInviteOpen(false);
  };

  return (
    <AppShell
      title="Team Management"
      description="Manage organization members, RBAC roles, and security review permissions."
      actions={
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4" />
          Invite Member
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#3B82F6]" />
            Organization Members ({team.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[#94A3B8]">
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {team.map((member) => (
                <tr key={member.id}>
                  <td className="py-3 pr-4 font-medium text-[#F8FAFC]">
                    {member.name}
                  </td>
                  <td className="py-3 pr-4 text-[#94A3B8]">{member.email}</td>
                  <td className="py-3 pr-4">
                    <Badge variant="primary">
                      <Shield className="h-3 w-3" />
                      {member.role}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        member.status === "active" ? "success" : "warning"
                      }
                      className="capitalize"
                    >
                      {member.status}
                    </Badge>
                  </td>
                  <td className="py-3 text-[#64748B]">
                    {formatDate(member.joinedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        description="Send an organization invitation with role-based access control."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Work Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="pl-9"
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamMember["role"])}
              className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC]"
            >
              <option value="Admin">Admin</option>
              <option value="Security Engineer">Security Engineer</option>
              <option value="Developer">Developer</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setInviteOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
