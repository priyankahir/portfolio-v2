import { ArrowUpRight } from "lucide-react";
import { WebMesh } from "@/components/home/WebMesh";
import { ChapterLabel } from "@/components/ui/Section";
import { profile } from "@/data/profile";

const DOMAINS = [
  { domain: "Full-stack MERN", desc: "MongoDB · Express · React · Node.js — features shipped end to end" },
  { domain: "Next.js & React", desc: "App Router · Server Components · SSR / SSG · TypeScript" },
  { domain: "API design & auth", desc: "REST · Express middleware · JWT · role-based access control" },
  { domain: "Data modelling", desc: "Mongoose schemas from access patterns · indexes · explain()" },
  { domain: "Real-time & payments", desc: "Socket.IO rooms & presence · Stripe + Razorpay behind one interface" },
  { domain: "State that scales", desc: "TanStack Query for server state · Zustand for UI state · RHF + Yup" },
  { domain: "AI integration", desc: "Claude API · RAG over a vector DB · streaming UI · AI-to-human handoff" },
];

const github = profile.socials.find((social) => social.icon === "github");

/**
 * [ 02 / 09 ] — sticky intro on the left; each skill comes into focus on the
 * right (`data-reveal="focus"` in globals.css), over a turning 3D web.
 */
export function Skills() {
  return (
    // overflow-clip, not hidden: `hidden` would stop the left column sticking.
    <section id="skills" aria-labelledby="skills-title" className="relative overflow-clip border-t border-white/[0.06] py-14 md:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="glow-coral absolute top-1/3 right-0 h-[600px] w-[600px] opacity-50" />
        <WebMesh className="absolute top-1/2 -right-[45%] h-[620px] w-[620px] -translate-y-1/2 opacity-50 md:-right-[12%] md:h-[900px] md:w-[900px] md:opacity-70" />
      </div>

      <div className="container-page relative grid items-start gap-10 md:grid-cols-12 md:gap-12">
        <div className="space-y-6 md:sticky md:top-28 md:col-span-5">
          <ChapterLabel section="skills" />
          <h2 id="skills-title" className="display text-d2 text-fg">
            Technical
            <br />
            toolkit.
          </h2>
          <p className="max-w-md text-body text-muted">
            The stack I reach for every day to ship SaaS products: a Node and Express API with auth at
            the boundary, MongoDB modelled on real queries, and React interfaces that stay fast when the
            data gets heavy.
          </p>
          {github && (
            <a
              href={github.url}
              target="_blank"
              rel="me noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 font-mono text-[11px] tracking-wider text-white/80 uppercase transition-colors hover:border-coral hover:text-coral"
            >
              View GitHub <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <ul className="space-y-8 md:col-span-7 md:space-y-10 md:py-4">
          {DOMAINS.map((item, index) => (
            <li key={item.domain} data-reveal="focus" className="group border-b border-white/[0.08] pb-7 md:pb-8">
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <h3 className="text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-none font-medium tracking-[-0.04em] text-white/75 transition-colors group-hover:text-white">
                  {item.domain}
                </h3>
                <span className="shrink-0 font-mono text-[11px] text-coral">[0{index + 1}]</span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-muted">{item.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
