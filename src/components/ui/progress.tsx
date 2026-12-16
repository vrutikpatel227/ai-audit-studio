import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  className?: string;
  barClassName?: string;
}

export function Progress({ value, className, barClassName }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-[#172338]",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-[#3B82F6] transition-all duration-300",
          barClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
