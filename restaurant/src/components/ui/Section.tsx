import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/format";

/** Вертикальный ритм между секциями: 80px → 120px */
export function Section({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return <section className={cn("py-20 lg:py-[120px]", className)} {...props} />;
}
