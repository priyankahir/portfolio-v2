import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ImpactMetric } from "@/types";

/**
 * One numbered case-study section on the 12-column grid: a sticky mono label
 * in columns 1–3, content from column 4. `wide` lets content (the diagram)
 * span the full width under the label instead.
 */
export function CaseSection({
  number,
  title,
  id,
  children,
  wide = false,
  reveal = true,
  className,
}: {
  number: number;
  title: string;
  id: string;
  children: ReactNode;
  wide?: boolean;
  /** Off for sections that can be above the fold. */
  reveal?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      data-inspect={`Case.${title.replace(/\s+/g, "")}`}
      className={cn("grid-12 gap-y-6 border-t border-line py-14 md:py-20", className)}
    >
      <div className={cn("col-span-12", wide ? "" : "md:col-span-3")}>
        <h2 id={id} className="label md:sticky md:top-24">
          <span className="text-primary">{String(number).padStart(2, "0")}</span>
          <span aria-hidden="true"> / </span>
          <span className="sr-only">: </span>
          {title}
        </h2>
      </div>
      <div data-reveal={reveal ? "" : undefined} className={cn("col-span-12 min-w-0", wide ? "" : "md:col-span-9")}>
        {children}
      </div>
    </section>
  );
}

/**
 * A measured outcome, or an explicit gap. Unmeasured numbers are never
 * estimated. In development they show as a `[METRIC: TODO]` slot for the owner
 * to fill in; the live site leaves them out (see lib/placeholders.ts).
 */
export function MetricSlot({ metric }: { metric: ImpactMetric }) {
  const missing = !metric.value;
  return (
    <div className={cn("rounded-xl p-5", missing ? "border border-dashed border-line-strong" : "border border-line bg-surface")}>
      <dt className="label">{metric.label}</dt>
      <dd className={cn("mt-3", missing ? "font-mono text-small text-faint" : "display text-d3 text-primary")}>
        {missing ? "[METRIC: TODO]" : metric.value}
      </dd>
    </div>
  );
}

/** Inline marker for owner-supplied content that's still missing. */
export function TodoText({ children }: { children: string }) {
  const parts = children.split(/(TODO:[^.]*\.?)/);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("TODO:") ? (
          <mark
            key={index}
            className="rounded border border-dashed border-ai/50 bg-ai-soft px-1 font-mono text-[0.85em] text-ai"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}
