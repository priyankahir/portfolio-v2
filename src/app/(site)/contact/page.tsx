import { Plus } from "lucide-react";
import { Contact } from "@/components/home/Contact";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section, SectionHeading } from "@/components/ui/Section";
import { faqs } from "@/data/approach";
import { profile } from "@/data/profile";
import { breadcrumbSchema, contactPageSchema, faqSchema, jsonLdGraph } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact",
  description: `Contact ${profile.name}, ${profile.role} in Ahmedabad, India. Available to join immediately for Full Stack Developer and Application Support roles.`,
  path: "/contact",
  keywords: ["hire full stack developer Ahmedabad", "application support developer", "immediate joiner"],
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          contactPageSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
          faqSchema(faqs)
        )}
      />

      <PageHeader
        title={
          <>
            Hiring, or building something? <em className="text-muted">Let&apos;s talk.</em>
          </>
        }
        description={`${profile.availability.statement} On-site in Ahmedabad, hybrid or remote. I read every message and usually reply within a day.`}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />

      <Contact />

      <Section inspect="Faq" tinted labelledBy="faq-title">
        <SectionHeading eyebrow="FAQ" id="faq-title" title="Before you write." />
        <div className="grid-12">
          <div className="col-span-12 border-t border-line md:col-span-9 md:col-start-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-body text-fg [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <Plus
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-open:rotate-45"
                  />
                </summary>
                <p className="max-w-2xl pb-6 text-small text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
