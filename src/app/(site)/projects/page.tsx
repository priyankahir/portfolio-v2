import { ProjectCards } from "@/components/projects/ProjectCards";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { projects } from "@/data/projects";
import { breadcrumbSchema, collectionPageSchema, jsonLdGraph } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Case Studies",
  description:
    "Full stack case studies from production: Capability.work (EHS SaaS with an AI Assistant and live support), CHRGD Technologies, KuberGrow and Rembrandt Advantage.",
  path: "/projects",
  keywords: ["full stack developer case studies", "React Next.js SaaS projects", "production support projects"],
});

export default function ProjectsPage() {
  const domainCount = new Set(projects.map((project) => project.domain)).size;

  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Case studies", path: "/projects" },
          ]),
          collectionPageSchema({
            name: "Case studies",
            description: "Full stack case studies across enterprise SaaS, franchise commerce, stock orders and assessment.",
            path: "/projects",
            items: projects.map((project) => ({ name: project.title, path: `/projects/${project.slug}` })),
          })
        )}
      />

      <PageHeader
        title={
          <>
            {projects.length} products, <em className="text-muted">in production.</em>
          </>
        }
        description={`Across ${domainCount} industries. Each case study covers the problem, my role, the constraints, the decisions that mattered and what shipped.`}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Case studies", path: "/projects" },
        ]}
      />

      <section aria-label="All case studies" className="py-16 md:py-24">
        <div className="container-page">
          <ProjectCards projects={projects} titleAs="h2" />
        </div>
      </section>
    </>
  );
}
