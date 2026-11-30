import type { ReactNode } from "react";
import { Enhancements } from "@/components/features/Enhancements";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { jsonLdGraph, personSchema, websiteSchema } from "@/lib/json-ld";
import { getSearchIndex } from "@/lib/search-index";

/**
 * The header, footer and search around every page. The 404 page for unknown
 * addresses sits outside the (site) layout, so it uses this directly.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={jsonLdGraph(personSchema(), websiteSchema())} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] inline-flex min-h-11 -translate-y-20 items-center rounded-md bg-coral px-4 font-mono text-xs text-ink uppercase transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        {children}
      </main>
      <Footer />
      <Enhancements search={getSearchIndex()} />
    </>
  );
}
