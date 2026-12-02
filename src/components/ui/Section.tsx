import type { ReactNode } from "react";
import { type HomeSectionId, TOTAL_SECTIONS, sectionMeta } from "@/data/navigation";
import { cn } from "@/lib/utils";

/** "[ 02 / 10 ] SKILLS" — the bracketed chapter label used across the site. */
export function ChapterLabel({
  section,
  children,
  className,
}: {
  section?: HomeSectionId;
  children?: ReactNode;
  className?: string;
}) {
  const meta = section ? sectionMeta(section) : null;
  return (
    <p className={cn("label text-coral!", className)}>
      {meta ? (
        <>
          <span aria-hidden="true">
            [ {meta.number} / {TOTAL_SECTIONS} ]{" "}
          </span>
          {meta.label}
        </>
      ) : (
        children
      )}
    </p>
  );
}

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Kept for markup compatibility; names the section in dev tools. */
  inspect?: string;
  tinted?: boolean;
  narrow?: boolean;
  labelledBy?: string;
  defer?: boolean;
}

export function Section({ id, children, className, inspect, tinted, narrow, labelledBy, defer }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy ?? (id ? `${id}-title` : undefined)}
      data-component={inspect}
      className={cn(
        "relative border-t border-line py-24 md:py-32",
        tinted && "bg-bg-subtle",
        defer && "defer-render",
        className
      )}
    >
      <div className={narrow ? "container-prose" : "container-page"}>{children}</div>
    </section>
  );
}

/** Label + big heading on the left, short mono blurb on the right. */
export function SectionHeading({
  section,
  eyebrow,
  id,
  title,
  description,
  action,
  className,
  as: Heading = "h2",
}: {
  section?: HomeSectionId;
  eyebrow?: string;
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  const headingId = id ?? (section ? `${section}-title` : undefined);
  return (
    <header
      data-reveal
      className={cn("mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end", className)}
    >
      <div>
        <ChapterLabel section={section} className="mb-4">
          {eyebrow}
        </ChapterLabel>
        <Heading id={headingId} className="display max-w-4xl text-d2 text-fg">
          {title}
        </Heading>
      </div>
      {(description || action) && (
        <div className="max-w-sm space-y-5 md:text-right">
          {description && <p className="font-mono text-xs leading-relaxed text-muted">{description}</p>}
          {action}
        </div>
      )}
    </header>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <ChapterLabel className={className}>{children}</ChapterLabel>;
}
