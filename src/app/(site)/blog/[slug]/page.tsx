import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HexGlyph } from "@/components/blog/HexGlyph";
import { NoteRows } from "@/components/blog/NoteRows";
import { PostBody } from "@/components/blog/PostBody";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { JsonLd } from "@/components/ui/JsonLd";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Section } from "@/components/ui/Section";
import { TagList } from "@/components/ui/Tag";
import { getPostBySlug, posts, sortedPosts } from "@/data/posts";
import { profile } from "@/data/profile";
import { blogPostingSchema, breadcrumbSchema, jsonLdGraph } from "@/lib/json-ld";
import { noteHeadings, toNote } from "@/lib/notes";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return buildMetadata({ title: "Article not found", noIndex: true });
  }

  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt ?? post.publishedAt,
    tags: post.tags,
    keywords: post.tags,
    hasOwnOgImage: true,
  });
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const headings = noteHeadings(post.body);

  // Prefer same-category articles, then fill from the rest, newest first.
  const related = [
    ...sortedPosts.filter(
      (entry) => entry.slug !== post.slug && entry.category === post.category
    ),
    ...sortedPosts.filter(
      (entry) => entry.slug !== post.slug && entry.category !== post.category
    ),
  ].slice(0, 3);

  return (
    <>
      <ScrollProgress />
      <JsonLd
        data={jsonLdGraph(
          blogPostingSchema(post),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Writing", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ])
        )}
      />

      <article>
        <header className="relative border-b border-line pt-28 pb-12 md:pt-36 md:pb-16">
          <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0 -z-10" />

          <div className="container-page">
            <nav aria-label="Breadcrumb" className="mb-8">
              <Link
                href="/blog"
                className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs text-faint transition-colors hover:text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                All field notes
              </Link>
            </nav>

            <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_10rem] lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-16">
              <div className="max-w-3xl">
                <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-faint">
                  <span className="text-coral">{post.category}</span>
                  <span>{post.readingMinutes} min read</span>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  <span>By {profile.name}</span>
                </p>
                <h1 className="display mt-5 text-[clamp(2rem,1.45rem+2.4vw,3.75rem)] leading-[1.04] text-balance text-fg">
                  {post.title}
                </h1>
                <p className="mt-6 max-w-2xl text-lead text-pretty text-muted">{post.excerpt}</p>
              </div>
              <HexGlyph name={post.slug} lit={headings.length} className="hex-glyph-live hidden w-full md:block" />
            </div>
          </div>
        </header>

        <Section className="py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-16">
            <div className="min-w-0 max-w-[46rem]">
              <PostBody blocks={post.body} />

              <footer className="mt-14 border-t border-line pt-8">
                <h2 className="label mb-4">Tagged</h2>
                <TagList items={post.tags} />
              </footer>
            </div>

            <TableOfContents headings={headings} />
          </div>
        </Section>

        <Section tinted>
          <h2 className="display mb-8 text-d3 text-fg">Keep reading</h2>
          <NoteRows notes={related.map(toNote)} compact />
        </Section>
      </article>
    </>
  );
}
