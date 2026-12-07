import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-gray-600"
          >
            {label}
          </label>
        ) : null}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "flex h-11 w-full rounded-xl border border-dojo-border bg-white px-3.5 text-sm text-dojo-obsidian placeholder:text-gray-400 transition-colors focus:border-dojo-navy-900 focus:outline-none focus:ring-2 focus:ring-dojo-navy-900/10 disabled:cursor-not-allowed disabled:bg-gray-50",
            error ? "border-dojo-red-600 focus:border-dojo-red-600 focus:ring-dojo-red-600/15" : "",
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-dojo-red-600">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-gray-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
