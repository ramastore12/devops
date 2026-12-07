"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-dojo-navy-900 text-white hover:bg-dojo-navy-800 active:scale-[0.99] shadow-sm",
  accent:
    "bg-dojo-red-600 text-white hover:bg-dojo-red-700 active:scale-[0.99] shadow-sm",
  secondary:
    "bg-dojo-navy-100 text-dojo-navy-900 hover:bg-dojo-navy-100/80",
  outline:
    "border border-dojo-border bg-white text-dojo-obsidian hover:bg-gray-50",
  ghost:
    "bg-transparent text-gray-700 hover:bg-gray-100 hover:text-dojo-obsidian",
  danger:
    "bg-red-50 text-dojo-red-700 border border-red-200 hover:bg-red-100",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm rounded-xl gap-2",
  icon: "h-10 w-10 rounded-xl p-0 justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dojo-navy-900/30 disabled:pointer-events-none disabled:opacity-55",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
