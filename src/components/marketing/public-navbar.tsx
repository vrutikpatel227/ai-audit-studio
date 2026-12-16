"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Capabilities", href: "/#capabilities" },
  { label: "Documentation", href: "/docs" },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" />

        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Login
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden rounded-md p-2 text-[#94A3B8] hover:bg-[#151F32] hover:text-[#F8FAFC] transition-colors"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#080D18] px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#94A3B8] hover:bg-[#151F32] hover:text-[#F8FAFC]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-white/[0.08]">
            <Link
              href="/login"
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            >
              <Button variant="secondary" className="w-full" size="sm">
                Login
              </Button>
            </Link>
            <Link
              href="/register"
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            >
              <Button className="w-full" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
