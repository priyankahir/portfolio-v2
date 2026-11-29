import { ProjectCards } from "@/components/projects/ProjectCards";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { projects } from "@/data/projects";
import { breadcrumbSchema, collectionPageSchema, jsonLdGraph } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Case Studies",
  description:
    "Six MERN case studies from production SaaS: a Claude + RAG assistant, a multi-tenant EHS platform, franchise payments, report builders, stock trading, real estate.",
  path: "/projects",
  keywords: ["MERN stack case studies", "Next.js SaaS projects", "Node.js Express projects"],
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
            description: "MERN stack case studies across EHS, AI, fintech, assessment, trading and real estate.",
            path: "/projects",
            items: projects.map((project) => ({ name: project.title, path: `/projects/${project.slug}` })),
          })
        )}
      />

      <PageHeader
        eyebrow="Case studies"
        title={
          <>
            {projects.length} products, <em className="text-muted">in production.</em>
          </>
        }
        description={`Across ${domainCount} industries. Each case study covers the problem, my role, the constraints, the architecture, the decisions that mattered and what shipped.`}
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
