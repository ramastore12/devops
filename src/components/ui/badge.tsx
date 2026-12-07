import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "navy" | "red" | "success" | "warning" | "muted";

const styles: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-800 border-gray-200",
  navy: "bg-dojo-navy-100 text-dojo-navy-900 border-dojo-navy-900/10",
  red: "bg-dojo-red-50 text-dojo-red-700 border-red-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  muted: "bg-slate-100 text-slate-600 border-slate-200",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
