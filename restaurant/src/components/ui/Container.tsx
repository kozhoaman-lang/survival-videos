import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/format";

type ContainerProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

/** Ширина контента 1280px, поля 24px на мобильном, 48–80px на десктопе */
export function Container<T extends ElementType = "div">({
  as,
  className,
  ...props
}: ContainerProps<T>) {
  const Tag = as ?? "div";
  return (
    <Tag
      className={cn("mx-auto w-full max-w-[1280px] px-6 md:px-12 xl:px-20", className)}
      {...props}
    />
  );
}
