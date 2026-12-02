import Image from "next/image";
import type { CSSProperties } from "react";
import { ChapterLabel } from "@/components/ui/Section";
import { currentPosition, education, experiences } from "@/data/experience";
import { cn, formatMonth } from "@/lib/utils";

/** [ 04 / 10 ] — intern → developer, one card per role, oldest first. */
export function Journey({ experience }: { experience: string }) {
  const degree = education[0];
  const job = experiences[0];
  const steps = [...job.positions].reverse();

  return (
    <section id="journey" aria-labelledby="journey-title" className="defer-render border-t border-white/[0.06] py-14 md:py-20">
      <div className="container-page">
        <div data-reveal className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.02] py-1 pr-3 pl-1">
              {/* Already round and grey. Doing either in CSS froze the first
                  scroll here for about 250ms. */}
              <Image src="/images/avatar.webp" alt="" width={20} height={20} unoptimized className="h-5 w-5" />
              <span className="font-mono text-[11px] tracking-wider text-muted uppercase">
                {currentPosition.company} · {currentPosition.title}
              </span>
            </p>
            <ChapterLabel section="journey" className="mb-4" />
            <h2 id="journey-title" className="display text-d2 text-fg">
              Driven by curiosity,
              <br />
              <em>powered by the stack.</em>
            </h2>
          </div>
          <p className="font-mono text-xs tracking-widest text-faint uppercase">
            ({experience} · build, ship, support)
          </p>
        </div>

        <ol className="grid gap-5 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              data-reveal
              style={{ "--i": index } as CSSProperties}
              className={cn(
                "honey-line group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.015] p-7 transition-colors hover:border-white/20",
                step.end === null && "lg:col-span-2"
              )}
            >
              <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
                <span className="font-mono text-2xl font-bold text-coral">0{index + 1}</span>
                <span className="text-right font-mono text-[11px] tracking-wider text-faint uppercase">
                  <time dateTime={step.start}>{formatMonth(step.start)}</time>
                  {" – "}
                  {step.end ? <time dateTime={step.end}>{formatMonth(step.end)}</time> : "Present"}
                </span>
              </div>
              <h3 className="text-lg leading-snug font-semibold text-fg transition-colors group-hover:text-coral">
                {step.title}
              </h3>
              <p className="mt-1 font-mono text-[11px] tracking-wider text-faint uppercase">
                {step.type} · {job.company}
              </p>
              {/* The wide card splits its list in two, to keep lines a readable length. */}
              <ul className={cn("mt-4 flex-1", step.end === null && "lg:columns-2 lg:gap-10")}>
                {step.highlights.map((highlight) => (
                  <li key={highlight} className="mb-2.5 flex break-inside-avoid gap-3 text-small text-muted">
                    <span aria-hidden="true" className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-coral" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tools">
                {step.tags.map((tag) => (
                  <li key={tag} className="rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p data-reveal className="mt-10 font-mono text-[11px] tracking-wider text-faint uppercase">
          {degree.degree} · {degree.institution} · {formatMonth(degree.start).slice(-4)}–
          {formatMonth(degree.end).slice(-4)} · <span className="text-coral">{degree.score}</span>
        </p>
      </div>
    </section>
  );
}
