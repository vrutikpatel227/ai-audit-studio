import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-xl border bg-[#050507]/90 px-3.5 py-2 text-sm text-[#FAFAFA] placeholder:text-[#71717A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/50 focus:border-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-[#EF4444]/70 focus:ring-[#EF4444]/50 focus:border-[#EF4444]"
            : "border-white/[0.1] hover:border-white/[0.18]",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
