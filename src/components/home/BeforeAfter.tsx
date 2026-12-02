import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Starfield } from "@/components/home/Starfield";
import { ChapterLabel } from "@/components/ui/Section";

/** Each row restates a real project's problem and what replaced it. */
const ROWS = [
  { project: "Capability.work", slug: "capability-work-ehs-platform", before: "Scattered spreadsheets", after: "One tenant-safe platform" },
  { project: "Rembrandt Advantage", slug: "rembrandt-assessment-platform", before: "A release per client", after: "Reports as config" },
  { project: "KuberGrow", slug: "kubergrow-order-pricing-platform", before: "Stale prices", after: "One cache, one price" },
];

/**
 * [ 06 / 10 ] — before → after as three slim rows. They play in turn: the
 * problem is struck out, light runs along the wire, and the answer lights
 * up. It runs on time alone, never on scroll, and everything stays readable
 * throughout. See "BEFORE / AFTER" in globals.css.
 */
export function BeforeAfter() {
  return (
    <section
      id="after-code"
      aria-labelledby="after-code-title"
      className="relative overflow-hidden border-t border-white/[0.06] bg-black py-14 md:py-20"
    >
      <Starfield className="absolute inset-0 h-full w-full opacity-70" />

      <div className="container-page relative">
        <header className="mb-8 flex flex-col justify-between gap-4 md:mb-10 md:flex-row md:items-end">
          <div>
            <ChapterLabel section="after-code" className="mb-4" />
            <h2 id="after-code-title" className="display text-d3 text-fg">
              Before, <em>and after.</em>
            </h2>
          </div>
          <p className="max-w-xs text-small text-balance text-muted md:text-right">
            Three real problems, and what replaced them in production.
          </p>
        </header>

        <ol className="border-t border-white/[0.12]">
          {ROWS.map((row, index) => (
            <li key={row.slug} style={{ "--n": index } as CSSProperties} className="border-b border-white/[0.12]">
              <Link
                href={`/projects/${row.slug}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-5 md:grid-cols-[minmax(0,1fr)_clamp(3rem,9vw,8rem)_minmax(0,1.15fr)_9.5rem_1.25rem] md:gap-x-6 md:py-6"
              >
                <span className="col-start-1 row-start-1 text-body text-muted md:text-[clamp(1.0625rem,0.6rem+0.95vw,1.5rem)] md:tracking-tight">
                  <span className="sr-only">Before: </span>
                  <span className="ba-strike">{row.before}</span>
                </span>
                <span aria-hidden="true" className="ba-wire hidden md:block">
                  <span className="ba-beam" />
                </span>
                <span className="col-start-1 row-start-2 text-[1.375rem] leading-tight font-semibold tracking-tight text-fg md:col-start-3 md:row-start-1 md:text-[clamp(1.1875rem,0.6rem+1.2vw,1.75rem)]">
                  <span className="sr-only">After: </span>
                  <span className="ba-answer" data-text={row.after}>
                    <span>{row.after}</span>
                  </span>
                </span>
                <span className="col-start-1 row-start-3 font-mono text-[11px] text-faint transition-colors group-hover:text-fg md:col-start-4 md:row-start-1 md:text-right">
                  {row.project}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="col-start-2 row-span-3 row-start-1 h-5 w-5 text-faint transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral md:col-start-5 md:row-span-1"
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
