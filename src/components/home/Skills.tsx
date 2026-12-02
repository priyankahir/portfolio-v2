import { ArrowUpRight, CodeXml, Gauge, Headset, Rocket, Server, Users, type LucideIcon } from "lucide-react";
import { WebMesh } from "@/components/home/WebMesh";
import { TechLogo } from "@/components/ui/TechLogo";
import { ChapterLabel } from "@/components/ui/Section";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import type { SkillGroup } from "@/types";

const GROUP_ICONS: Record<SkillGroup["icon"], LucideIcon> = {
  code: CodeXml,
  server: Server,
  support: Headset,
  deploy: Rocket,
  performance: Gauge,
  team: Users,
};

const github = profile.socials.find((social) => social.icon === "github");

/**
 * [ 02 / 10 ] — sticky intro on the left; each skill category comes into
 * focus on the right (`data-reveal="focus"` in globals.css), over a turning
 * 3D web. Tools with a logo show it; practices and concepts don't need one.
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
            What I use to build and support production web applications: typed React and Next.js
            interfaces, Node.js REST APIs with real-time messaging, and the habits that keep a live
            application healthy after release.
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
          {skillGroups.map((group, index) => {
            const Icon = GROUP_ICONS[group.icon];
            return (
              <li key={group.id} data-reveal="focus" className="group border-b border-white/[0.08] pb-7 md:pb-8">
                <div className="mb-2 flex items-start justify-between gap-4">
                  <h3 className="flex items-start gap-3 text-[clamp(1.5rem,1.05rem+1.9vw,2.75rem)] leading-[1.05] font-medium tracking-[-0.04em] text-white/75 transition-colors group-hover:text-white">
                    <Icon aria-hidden="true" className="mt-[0.12em] h-[0.8em] w-[0.8em] shrink-0 text-coral" strokeWidth={1.75} />
                    {group.title}
                  </h3>
                  <span className="mt-1.5 shrink-0 font-mono text-[11px] text-coral">[0{index + 1}]</span>
                </div>
                <p className="font-mono text-xs leading-relaxed text-muted">{group.description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${group.title} skills`}>
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-2.5 py-1 font-mono text-[11px] leading-snug text-muted"
                    >
                      {skill.logo ? (
                        <TechLogo id={skill.logo} className="h-3.5 w-3.5 text-white/60" />
                      ) : (
                        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-coral/70" />
                      )}
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
