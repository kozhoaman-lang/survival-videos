import { cn } from "@/lib/format";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  as: Tag = "h2",
  className,
}: Props) {
  return (
    <Reveal
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && (
        <p className="mb-4 font-sans text-sm font-medium uppercase tracking-[0.2em] text-olive">
          {eyebrow}
        </p>
      )}
      <Tag
        className={cn(
          Tag === "h1"
            ? "text-5xl md:text-6xl lg:text-[64px]"
            : "text-[32px] md:text-[40px]",
        )}
      >
        {title}
      </Tag>
      {description && (
        <p className="mt-5 text-base text-ink/70 md:text-lg">{description}</p>
      )}
    </Reveal>
  );
}
