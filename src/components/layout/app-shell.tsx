"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Code2,
  FileText,
  FolderKanban,
  Gauge,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useAppStore } from "@/features/store/app-store";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "New Audit", href: "/audits/new", icon: PlusCircle },
      { label: "Live Audit", href: "/audits/live", icon: Radio },
      { label: "Audit History", href: "/audits", icon: History },
    ],
  },
  {
    label: "Analysis & Triage",
    items: [
      { label: "Findings", href: "/findings", icon: AlertTriangle },
      { label: "Security Center", href: "/security", icon: ShieldAlert },
      { label: "Performance", href: "/performance", icon: Gauge },
      { label: "Code Analysis", href: "/code-analysis", icon: Code2 },
      { label: "Reports", href: "/reports", icon: FileText },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Team Management", href: "/team", icon: Users },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, organizationName, logoutUser, audits, backendConnected } =
    useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const runningCount = audits.filter((a) => a.status === "running").length;

  const handleLogout = async () => {
    await logoutUser();
    router.push("/login");
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/findings?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const isActive = (href: string) => {
    if (
      href === "/audits" &&
      (pathname === "/audits/new" || pathname === "/audits/live")
    ) {
      return false;
    }
    return (
      pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#08090D] border-r border-white/[0.08]">
      <div className="flex h-14 items-center justify-between px-4 border-b border-white/[0.08]">
        <BrandLogo href="/dashboard" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#13151D]"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pt-3.5 pb-1">
        <div className="rounded-xl border border-white/[0.07] bg-[#0C0D12] px-3 py-2">
          <div className="text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
            Organization
          </div>
          <div className="mt-0.5 truncate text-xs font-medium text-[#FAFAFA]">
            {organizationName}
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "relative flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "text-[#FAFAFA]"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.03]"
                    )}
                  >
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#13151D] border border-white/[0.1]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          active ? "text-[#3B82F6]" : "text-[#71717A]"
                        )}
                      />
                      {item.label}
                    </span>
                    {item.href === "/audits" && runningCount > 0 && (
                      <span className="relative z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3B82F6]/20 px-1.5 font-mono text-[10px] font-semibold text-[#60A5FA]">
                        {runningCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.08] p-3">
        <div className="flex items-center justify-between rounded-xl bg-[#0C0D12] px-2.5 py-2 border border-white/[0.07]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#13151D] text-[11px] font-semibold text-[#FAFAFA] border border-white/10">
              {user.avatarInitials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-[#FAFAFA]">
                {user.fullName}
              </div>
              <div className="truncate text-[11px] text-[#71717A]">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-md p-1.5 text-[#71717A] hover:bg-[#13151D] hover:text-[#EF4444] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050507] text-[#FAFAFA] flex">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-60 h-full">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#13151D]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form
              onSubmit={handleQuickSearch}
              className="hidden sm:flex items-center relative w-72 md:w-80"
            >
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#71717A]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search findings, CWEs, endpoints..."
                className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#0C0D12] pl-8 pr-3 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0C0D12] px-3 py-1 text-[11px] font-medium text-[#A1A1AA]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendConnected ? "bg-[#10B981]" : "bg-[#F59E0B]"
                }`}
              />
              {backendConnected ? "FastAPI + DB Live" : "Demo Mode (Sign in for DB)"}
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0C0D12] px-2.5 py-1 text-xs hover:border-white/[0.16] transition-colors cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3B82F6]/20 text-[10px] font-semibold text-[#60A5FA]">
                  {user.avatarInitials}
                </span>
                <span className="hidden sm:inline font-medium text-[#FAFAFA]">
                  {user.fullName}
                </span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-52 z-20 rounded-2xl border border-white/[0.1] bg-[#0C0D12] p-1.5 shadow-2xl">
                    <div className="px-3 py-2 border-b border-white/[0.08]">
                      <div className="text-xs font-semibold text-[#FAFAFA]">
                        {user.fullName}
                      </div>
                      <div className="truncate text-[11px] text-[#A1A1AA]">
                        {user.email}
                      </div>
                    </div>
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#A1A1AA] hover:bg-[#13151D] hover:text-[#FAFAFA]"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Account Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#F87171] hover:bg-[#EF4444]/10 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#FAFAFA]">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
                  {description}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex items-center gap-2.5">{actions}</div>
            )}
          </div>

          {children}
        </motion.main>

        <footer className="border-t border-white/[0.06] px-4 sm:px-6 lg:px-8 py-4 text-center text-xs text-[#71717A]">
          © 2026 AI Audit Studio • Developed by{" "}
          <span className="font-medium text-[#A1A1AA]">Vrutik Patel</span>
        </footer>
      </div>
    </div>
  );
}
