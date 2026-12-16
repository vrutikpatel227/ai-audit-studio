import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050507] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#FAFAFA] text-[#050507] hover:bg-white shadow-[0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.6)] font-semibold",
        accent:
          "bg-[#3B82F6] text-white hover:bg-[#2563EB] border border-blue-400/20 shadow-[0_4px_16px_rgba(59,130,246,0.28)]",
        secondary:
          "bg-[#13151D] text-[#FAFAFA] border border-white/[0.1] hover:bg-[#1A1D28] hover:border-white/[0.18]",
        outline:
          "border border-white/[0.12] bg-transparent text-[#FAFAFA] hover:bg-[#13151D] hover:border-white/[0.22]",
        ghost:
          "bg-transparent text-[#A1A1AA] hover:bg-[#13151D] hover:text-[#FAFAFA]",
        danger:
          "bg-[#EF4444]/10 text-[#F87171] border border-[#EF4444]/25 hover:bg-[#EF4444] hover:text-white",
        dangerSolid:
          "bg-[#EF4444] text-white hover:bg-[#DC2626]",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-lg",
        md: "h-9 px-4 text-sm",
        lg: "h-11 px-6 text-sm font-semibold",
        icon: "h-8 w-8 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
