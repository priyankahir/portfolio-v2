import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CaseSection, MetricSlot, TodoText } from "@/components/projects/CaseStudy";
import { LinkButton } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Tag, TagList } from "@/components/ui/Tag";
import { getPostBySlug } from "@/data/posts";
import { getProjectBySlug, projects } from "@/data/projects";
import { breadcrumbSchema, jsonLdGraph, projectSchema } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

/** Every case study is statically generated at build time. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return buildMetadata({ title: "Project not found", noIndex: true });

  return buildMetadata({
    title: `${project.title} — Case Study`,
    description: project.summary,
    path: `/projects/${project.slug}`,
    type: "article",
    keywords: [...project.stack, project.domain, `${project.title} case study`],
    hasOwnOgImage: true,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const index = projects.findIndex((entry) => entry.slug === project.slug);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const isAi = project.domain.includes("AI");

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: "/projects" },
    { name: project.title, path: `/projects/${project.slug}` },
  ];

  return (
    <article>
      <JsonLd data={jsonLdGraph(projectSchema(project), breadcrumbSchema(crumbs))} />

      {/* ---- Header: asymmetric — title across 9 columns, facts in a 3-column rail ---- */}
      <header data-inspect="CaseStudyHeader" className="relative border-b border-line pt-28 pb-14 md:pt-40 md:pb-20">
        <div aria-hidden="true" className="bg-grid mask-fade-y pointer-events-none absolute inset-0 -z-10 opacity-70" />
        <div className="container-page">
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="label flex flex-wrap items-center gap-2">
              {crumbs.map((crumb, position) => (
                <li key={crumb.path} className="flex items-center gap-2">
                  {position > 0 && <span aria-hidden="true">/</span>}
                  {position === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-muted">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link href={crumb.path} className="hover:text-primary">
                      {crumb.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="grid-12 gap-y-10">
            <div className="col-span-12 lg:col-span-9">
              <p className="label">
                Case study <span className="text-primary">{String(index + 1).padStart(2, "0")}</span> of{" "}
                {String(projects.length).padStart(2, "0")} · {project.domain}
              </p>
              <h1 className="display mt-6 text-[clamp(2.25rem,0.9rem+7.4vw,9.5rem)] leading-[0.9] text-fg [overflow-wrap:anywhere]">
                <ViewTransition name={`project-title-${project.slug}`}>
                  <span className="inline-block">{project.title}</span>
                </ViewTransition>
              </h1>
              <p className="mt-8 max-w-3xl text-lead text-muted">{project.summary}</p>
            </div>

            <dl className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-5 self-end border-t border-line pt-6 lg:col-span-3 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div>
                <dt className="label">Role</dt>
                <dd className="mt-1.5 text-small text-fg">
                  <TodoText>{project.role}</TodoText>
                </dd>
              </div>
              <div>
                <dt className="label">Year</dt>
                <dd className="mt-1.5 text-small text-fg">{project.year}</dd>
              </div>
              <div>
                <dt className="label">Status</dt>
                <dd className="mt-1.5">
                  <Tag tone={isAi ? "ai" : "primary"}>{project.status}</Tag>
                </dd>
              </div>
              <div>
                <dt className="label">Built with</dt>
                <dd className="mt-1.5 text-small text-fg">{project.stack.slice(0, 3).join(", ")}</dd>
              </div>
            </dl>
          </div>

          {project.draft && (
            <p className="mt-10 rounded-lg border border-dashed border-ai/50 bg-ai-soft px-4 py-3 font-mono text-xs text-ai">
              Draft case study: sections marked TODO are waiting on details from the owner.
            </p>
          )}
        </div>
      </header>

      <div className="container-page pb-8">
        <CaseSection number={1} title="Problem" id="problem" reveal={false}>
          <p className="display max-w-4xl text-[clamp(1.5rem,1.15rem+1.3vw,2.375rem)] leading-[1.2] text-fg">
            {project.problem}
          </p>
        </CaseSection>

        <CaseSection number={2} title="My role" id="role">
          <p className="font-mono text-xs text-primary">
            <TodoText>{project.role}</TodoText>
          </p>
          <ol className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {project.approach.map((item, position) => (
              <li key={item} className="flex gap-4">
                <span aria-hidden="true" className="font-mono text-[11px] leading-7 text-faint">
                  {String(position + 1).padStart(2, "0")}
                </span>
                <p className="text-body text-muted">
                  <TodoText>{item}</TodoText>
                </p>
              </li>
            ))}
          </ol>
        </CaseSection>

        <CaseSection number={3} title="Constraints" id="constraints">
          <ul
            className={cn(
              "grid gap-px overflow-hidden rounded-xl border border-line bg-line",
              project.constraints.length === 2 && "md:grid-cols-2",
              project.constraints.length > 2 && "md:grid-cols-3"
            )}
          >
            {project.constraints.map((constraint) => (
              <li key={constraint} className="bg-bg p-6 text-small text-fg">
                <TodoText>{constraint}</TodoText>
              </li>
            ))}
          </ul>
        </CaseSection>

        <CaseSection number={4} title="Key decisions" id="decisions">
          <ol className="grid gap-4 md:grid-cols-2">
            {project.decisions.map((decision, position) => {
              const post = decision.postSlug ? getPostBySlug(decision.postSlug) : undefined;
              return (
                <li key={decision.title} className="panel flex flex-col p-6 md:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <Tag tone={decision.tag === "AI" ? "ai" : "primary"}>{decision.tag}</Tag>
                    <span aria-hidden="true" className="font-mono text-[11px] text-faint">
                      {String(position + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-h3 font-medium text-fg">{decision.title}</h3>
                  <p className="mt-3 flex-1 text-small text-muted">
                    <TodoText>{decision.body}</TodoText>
                  </p>
                  {post && (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-primary"
                    >
                      <span className="link-underline">Deep dive: {post.title}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </CaseSection>

        <CaseSection number={5} title="Outcome" id="outcome">
          <p className="max-w-3xl text-lead text-fg">
            <TodoText>{project.outcome}</TodoText>
          </p>
          {project.impact.length > 0 && (
            <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.impact.map((metric) => (
                <MetricSlot key={metric.label} metric={metric} />
              ))}
            </dl>
          )}
          <dl className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="bg-bg p-5">
                <dt className="label">{metric.label}</dt>
                <dd className="mt-2 text-small text-fg">{metric.value}</dd>
              </div>
            ))}
          </dl>
        </CaseSection>

        <CaseSection number={6} title="Stack" id="stack">
          <TagList items={project.stack} />
        </CaseSection>
      </div>

      {/* ---- Next / previous ---- */}
      <nav aria-label="More case studies" className="border-t border-line">
        <div className="container-page grid md:grid-cols-2">
          {[
            { project: previous, label: "Previous", Icon: ArrowLeft },
            { project: next, label: "Next", Icon: ArrowRight },
          ].map(({ project: entry, label, Icon }, position) => (
            <Link
              key={label}
              href={`/projects/${entry.slug}`}
              className={
                "group flex flex-col gap-3 py-10 transition-colors hover:text-primary md:py-14 " +
                (position === 1 ? "border-t border-line md:items-end md:border-t-0 md:border-l md:pl-10 md:text-right" : "md:pr-10")
              }
            >
              <span className="label flex items-center gap-2">
                {position === 0 && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                {label}
                {position === 1 && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
              <span className="display text-d3 text-fg group-hover:text-primary">{entry.title}</span>
              <span className="font-mono text-[11px] text-faint">{entry.domain}</span>
            </Link>
          ))}
        </div>
      </nav>

      <section aria-labelledby="case-cta" className="border-t border-line bg-bg-subtle">
        <div className="container-page flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="case-cta" className="display text-d3 text-fg">
              Want the detail behind this?
            </h2>
            <p className="mt-2 text-small text-muted">
              Happy to walk through the trade-offs, and what I&apos;d do differently, in an interview.
            </p>
          </div>
          <LinkButton href="/contact" size="lg">
            Get in touch <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
        </div>
      </section>
    </article>
  );
}
