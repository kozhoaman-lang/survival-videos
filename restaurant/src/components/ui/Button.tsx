import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/format";

type Variant = "primary" | "secondary" | "light";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-sans font-medium " +
  "transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-out " +
  "hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-offset-4 " +
  "disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-wine text-white shadow-sm hover:bg-wine-dark hover:shadow-md",
  secondary: "border border-wine text-wine bg-transparent hover:bg-wine hover:text-white",
  light: "border border-white/70 text-white bg-transparent hover:bg-white hover:text-ink",
};

const sizes: Record<Size, string> = {
  md: "px-7 py-3.5 text-base",
  sm: "px-5 py-2.5 text-sm",
};

export const buttonClasses = (variant: Variant = "primary", size: Size = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);

type Common = { variant?: Variant; size?: Size; children: ReactNode; className?: string };

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  ...props
}: Common & ComponentPropsWithoutRef<typeof Link>) {
  const external = typeof href === "string" && /^(https?:|tel:|mailto:)/.test(href);
  if (external) {
    return (
      <a
        href={href as string}
        className={buttonClasses(variant, size, className)}
        {...(href.toString().startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(props as ComponentPropsWithoutRef<"a">)}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...props
}: Common & ComponentPropsWithoutRef<"button">) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}
