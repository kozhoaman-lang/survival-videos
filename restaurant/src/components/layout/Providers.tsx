"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Учитываем системную настройку «уменьшить движение» */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
