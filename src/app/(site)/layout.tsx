import { Enhancements } from "@/components/features/Enhancements";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { jsonLdGraph, personSchema, websiteSchema } from "@/lib/json-ld";
import { getSearchIndex } from "@/lib/search-index";

export const revalidate = 86400;

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={jsonLdGraph(personSchema(), websiteSchema())} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-md bg-coral px-4 py-2 font-mono text-xs text-ink uppercase transition-transform focus:translate-y-0"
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
