"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface DojoImageProps extends Omit<ImageProps, "onError"> {
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function DojoImage({
  src,
  alt,
  className,
  fallbackLabel,
  fallbackClassName,
  fill,
  width,
  height,
  ...props
}: DojoImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-dojo-navy-900 via-dojo-navy-800 to-dojo-obsidian text-white/80 select-none overflow-hidden",
          fill ? "absolute inset-0 h-full w-full" : "",
          fallbackClassName,
          className
        )}
        style={!fill ? { width, height } : undefined}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-dojo-red-600/90 text-xs font-extrabold tracking-wider text-white shadow-sm">
          SD
        </div>
        {fallbackLabel ? (
          <span className="mt-2 px-3 text-center text-[11px] font-medium tracking-wide text-white/70">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      className={className}
      onError={() => setHasError(true)}
      {...props}
    />
  );
}
