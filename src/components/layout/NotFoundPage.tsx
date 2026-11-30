import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { HexGlyph } from "@/components/blog/HexGlyph";
import { LinkButton } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";

export const notFoundMetadata = buildMetadata({ title: "Page not found", path: "/404", noIndex: true });

/** The 404 page, used for unknown addresses and for missing projects or articles. */
export function NotFoundPage() {
  return (
    <div className="relative flex flex-1 items-center">
      <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0" />
      <div className="container-page relative grid items-center gap-10 pt-32 pb-20 md:grid-cols-[minmax(0,1fr)_16rem] md:pt-40 md:pb-28 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <p className="label text-coral!">Error 404</p>
          <h1 className="display mt-5 text-d2 text-fg">
            This cell{" "}
            <br />
            <em>is empty.</em>
          </h1>
          <p className="mt-6 max-w-md text-lead text-pretty text-muted">
            The page you were after has moved, or never existed. Everything else is still in the hive.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="/" size="lg">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to home
            </LinkButton>
            <LinkButton href="/projects" variant="secondary" size="lg">
              Case studies
            </LinkButton>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-1.5 text-small text-muted">
            Or try the
            <Link href="/blog" className="inline-flex min-h-11 items-center text-coral hover:underline">
              articles
            </Link>
            or
            <Link href="/contact" className="inline-flex min-h-11 items-center text-coral hover:underline">
              contact page
            </Link>
          </p>
        </div>
        <HexGlyph name="404" lit={4} className="hex-glyph-live hidden w-full md:block" />
      </div>
    </div>
  );
}
