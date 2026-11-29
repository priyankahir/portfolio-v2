import { AiNative } from "@/components/home/AiNative";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { Hero } from "@/components/home/Hero";
import { Journey } from "@/components/home/Journey";
import { Principles } from "@/components/home/Principles";
import { Process } from "@/components/home/Process";
import { Skills } from "@/components/home/Skills";
import { Work } from "@/components/home/Work";
import { JsonLd } from "@/components/ui/JsonLd";
import { featuredProjects } from "@/data/projects";
import { getExperience } from "@/lib/experience";
import { jsonLdGraph, profilePageSchema, projectListSchema } from "@/lib/json-ld";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({ path: "/", type: "profile" });

/** Nine chapters; [ 09 / 09 ] Contact is the site-wide coral footer. */
export default function HomePage() {
  const experience = getExperience().label;

  return (
    <>
      <JsonLd data={jsonLdGraph(profilePageSchema(), projectListSchema(featuredProjects))} />
      <Hero experience={experience} />
      <Skills />
      <Journey experience={experience} />
      <Work />
      <BeforeAfter />
      <AiNative />
      <Process />
      <Principles />
    </>
  );
}
