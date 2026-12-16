import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-3 group", className)}
    >
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#161922] to-[#0B0C10] border border-white/[0.14] shadow-[0_2px_12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)] group-hover:border-[#3B82F6]/50 transition-all duration-200">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="auditLogoGrad"
              x1="4"
              y1="3"
              x2="20"
              y2="21"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          {/* Outer Precision Hex-Shield */}
          <path
            d="M12 2.2L4.2 5.7V11.8C4.2 16.65 7.5 21.1 12 22.4C16.5 21.1 19.8 16.65 19.8 11.8V5.7L12 2.2Z"
            stroke="url(#auditLogoGrad)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Inner Verification Prism */}
          <path
            d="M8.5 12.2L10.8 14.5L15.6 9.5"
            stroke="#FAFAFA"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top Calibration Node */}
          <circle cx="12" cy="6.2" r="1.1" fill="#06B6D4" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[14px] font-semibold tracking-tight text-[#FAFAFA] group-hover:text-white transition-colors">
            AI Audit Studio
          </span>
          <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#71717A]">
            Security &amp; QA
          </span>
        </div>
      )}
    </Link>
  );
}
