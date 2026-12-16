"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/features/store/app-store";

export default function LoginPage() {
  const router = useRouter();
  const { loginUser } = useAppStore();

  const [email, setEmail] = useState("vrutik.patel@aiauditstudio.io");
  const [password, setPassword] = useState("EnterpriseAudit#2026");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please verify your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-[#050507] bg-dot-matrix flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <BrandLogo href="/" />
        </div>

        <div className="rounded-2xl border border-white/[0.1] bg-[#0C0D12] p-7 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
              Sign in to AI Audit Studio
            </h1>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Access your projects, audit engines, and technical PDF reports.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#F87171]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-xs font-medium text-[#94A3B8]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-[#3B82F6] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-9 pr-10"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-5 rounded-lg border border-slate-800 bg-[#080D18]/70 p-3 text-[11px] text-[#94A3B8]">
            <span className="font-medium text-[#F8FAFC]">Phase 1 Demo Mode:</span>{" "}
            Pre-filled credentials sign into the mock enterprise workspace. Enter{" "}
            <code className="text-[#F8FAFC]">wrongpassword</code> to preview the
            invalid-credentials state.
          </div>

          <p className="mt-6 text-center text-sm text-[#94A3B8]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-[#3B82F6] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        description="Enter your account email and we will send password reset instructions (simulated in Phase 1)."
      >
        {resetSent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 p-3.5 text-sm text-[#4ADE80]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                If an account exists for <strong>{resetEmail}</strong>, a
                password reset link has been dispatched.
              </span>
            </div>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setForgotOpen(false)}
            >
              Return to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Account Email
              </label>
              <Input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="name@company.com"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setForgotOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Send Reset Link</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
