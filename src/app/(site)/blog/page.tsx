import { NoteFilter } from "@/components/blog/NoteFilter";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { postCategories, sortedPosts } from "@/data/posts";
import { breadcrumbSchema, collectionPageSchema, jsonLdGraph } from "@/lib/json-ld";
import { toNote } from "@/lib/notes";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Blog",
  description:
    "Notes on React architecture, TanStack Query and Zustand, AI/RAG interfaces, schema-driven forms and Core Web Vitals for data-heavy dashboards.",
  path: "/blog",
  keywords: [
    "React blog",
    "Next.js articles",
    "full stack architecture articles",
    "TanStack Query guide",
  ],
});

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Writing", path: "/blog" },
          ]),
          collectionPageSchema({
            name: "Blog",
            description: "Articles on full stack architecture, AI interfaces and web performance.",
            path: "/blog",
            items: sortedPosts.map((post) => ({
              name: post.title,
              path: `/blog/${post.slug}`,
            })),
          })
        )}
      />

      <div className="relative">
        <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-x-0 top-0 h-136" />

        <div className="container-page relative pt-28 pb-16 md:pt-36 md:pb-24">
          <Breadcrumbs
            crumbs={[
              { name: "Home", path: "/" },
              { name: "Writing", path: "/blog" },
            ]}
            className="mb-5 md:mb-7"
          />
          {/* The heading is the page's largest text, so it never animates. */}
          <header className="mb-12 flex flex-col justify-between gap-6 md:mb-16 lg:flex-row lg:items-end">
            <h1 className="display text-d2 text-fg">
              Field notes
              <br />
              <em>from the hive.</em>
            </h1>
            <p className="max-w-sm text-body text-pretty text-muted lg:text-right">
              Short lessons from real builds. Each note has its own comb, with one lit cell for every section inside.
            </p>
          </header>

          <NoteFilter notes={sortedPosts.map(toNote)} categories={postCategories} />
        </div>
      </div>
    </>
  );
}
