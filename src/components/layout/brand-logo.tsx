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
      className={cn("inline-flex items-center gap-2.5 group", className)}
    >
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0C0D12] border border-white/[0.14] shadow-[0_2px_10px_rgba(0,0,0,0.5)] group-hover:border-white/25 transition-colors">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.25L4.5 5.625V11.625C4.5 16.575 7.7 21.1125 12 22.5C16.3 21.1125 19.5 16.575 19.5 11.625V5.625L12 2.25Z"
            stroke="#FAFAFA"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M9 14.5L12 8L15 14.5"
            stroke="#3B82F6"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.1 12.6H13.9"
            stroke="#06B6D4"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-[#FAFAFA] group-hover:text-white transition-colors">
            AI Audit Studio
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#71717A]">
            Security &amp; QA
          </span>
        </div>
      )}
    </Link>
  );
}
