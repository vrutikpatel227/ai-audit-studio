import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050507] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo href="/" />
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Enterprise website & software auditing platform combining
              deterministic test engines with AI-assisted technical analysis.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#F8FAFC]">Product</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link href="/#features" className="hover:text-[#F8FAFC] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#capabilities" className="hover:text-[#F8FAFC] transition-colors">
                  Audit Capabilities
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#F8FAFC] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#F8FAFC] transition-colors">
                  Live Demo Workspace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#F8FAFC]">Resources</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link href="/docs" className="hover:text-[#F8FAFC] transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#F8FAFC] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F8FAFC] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#F8FAFC] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#F8FAFC]">Legal & Contact</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link href="/docs#privacy" className="hover:text-[#F8FAFC] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/docs#terms" className="hover:text-[#F8FAFC] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="mailto:security@aiauditstudio.io"
                  className="hover:text-[#F8FAFC] transition-colors"
                >
                  security@aiauditstudio.io
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 sm:flex-row">
          <p className="text-xs text-[#64748B]">
            © 2026 AI Audit Studio. All rights reserved.
          </p>
          <p className="text-xs text-[#71717A]">
            Developed by{" "}
            <span className="font-medium text-[#FAFAFA]">Vrutik Patel</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
