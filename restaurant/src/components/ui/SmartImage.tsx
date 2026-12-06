"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/format";

/**
 * next/image с мягким появлением и аккуратной заглушкой,
 * если файл недоступен.
 */
export function SmartImage({ className, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "absolute inset-0 bg-gradient-to-br from-[#e9ded3] via-[#efe6dd] to-[#dccbbb]",
          className,
        )}
      />
    );
  }

  return (
    <Image
      alt={alt}
      className={cn(
        "transition-opacity duration-700",
        loaded ? "opacity-100" : "opacity-0",
        className,
      )}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
