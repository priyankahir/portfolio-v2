import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProjectCards } from "@/components/projects/ProjectCards";
import { ChapterLabel } from "@/components/ui/Section";
import { featuredProjects } from "@/data/projects";

/** [ 05 / 10 ] — four production products; each card opens its case-study page. */
export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative border-t border-white/[0.06] py-14 md:py-20">
      <div className="container-page">
        <div data-reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <ChapterLabel section="work" className="mb-4" />
            <h2 id="work-title" className="display text-d2 text-fg">
              Selected work.
              <br />
              <em>Things I&apos;ve shipped.</em>
            </h2>
          </div>
          <div className="max-w-xs space-y-1 md:text-right">
            <p className="font-mono text-xs leading-relaxed text-muted">
              Enterprise SaaS and commerce products in production, from EHS training with an AI assistant to
              franchise payments, stock orders and assessment reports.
            </p>
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] tracking-wider text-coral uppercase hover:underline"
            >
              All case studies <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ProjectCards projects={featuredProjects} />
      </div>
    </section>
  );
}
