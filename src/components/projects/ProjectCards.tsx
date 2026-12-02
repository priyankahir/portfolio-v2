import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, ViewTransition } from "react";
import type { Project } from "@/types";

/**
 * Compact project cards in the same style as the Journey cards: no media,
 * no client JavaScript. The whole card links to the full case-study page.
 */
export function ProjectCards({ projects, titleAs: Title = "h3" }: { projects: Project[]; titleAs?: "h2" | "h3" }) {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((project, index) => (
        <li
          key={project.id}
          data-reveal
          style={{ "--i": index % 3 } as CSSProperties}
          className="honey-line group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a] p-6 transition-colors focus-within:border-coral hover:border-coral/50 md:p-7"
        >
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <span className="font-mono text-2xl font-bold text-coral">0{index + 1}</span>
            <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 text-right">
              {project.highlight && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/35 bg-ai-soft px-2.5 py-0.5 font-mono text-[11px] tracking-wider text-ai uppercase">
                  <span aria-hidden="true" className="pulse-dot h-1 w-1 rounded-full bg-ai" />
                  {project.highlight}
                </span>
              )}
              <span className="font-mono text-[11px] tracking-wider text-faint uppercase">{project.domain}</span>
            </span>
          </div>

          <Title className="text-xl leading-snug font-semibold tracking-tight text-fg transition-colors group-hover:text-coral">
            <Link href={`/projects/${project.slug}`} className="outline-none after:absolute after:inset-0 after:content-['']">
              <ViewTransition name={`project-title-${project.slug}`}>
                <span>{project.title}</span>
              </ViewTransition>
            </Link>
          </Title>
          <p className="mt-1 font-mono text-[11px] leading-relaxed text-faint">{project.subtitle}</p>
          <p className="mt-4 text-small text-muted">{project.summary}</p>

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
              {project.stack.slice(0, 3).map((tech) => (
                <li key={tech} className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-muted">
                  {tech}
                </li>
              ))}
            </ul>
            <ArrowUpRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-faint transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral"
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
