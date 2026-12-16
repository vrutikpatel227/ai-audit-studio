import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#13151D] text-[#A1A1AA] border-white/[0.08]",
        primary: "bg-[#3B82F6]/12 text-[#60A5FA] border-[#3B82F6]/25",
        success: "bg-[#10B981]/12 text-[#34D399] border-[#10B981]/25",
        warning: "bg-[#F59E0B]/12 text-[#FBBF24] border-[#F59E0B]/25",
        critical: "bg-[#EF4444]/12 text-[#F87171] border-[#EF4444]/25",
        info: "bg-cyan-500/12 text-cyan-400 border-cyan-500/25",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
