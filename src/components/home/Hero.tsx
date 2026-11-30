import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { HeroVisual } from "@/components/home/HeroVisual";
import { RotatingWord } from "@/components/home/RotatingWord";
import { LocalTime } from "@/components/layout/LocalTime";
import { LinkButton } from "@/components/ui/Button";
import { TOTAL_SECTIONS } from "@/data/navigation";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

const STACK = ["MongoDB", "Express.js", "React", "Node.js", "Next.js", "TypeScript", "Socket.IO", "Stripe", "Claude API", "AWS EC2"];

/** Things already built for the projects on this page. The longest has 14 characters. */
const REFINED_INTO = ["products.", "platforms.", "dashboards.", "payment flows.", "AI assistants."];

/**
 * "Raw ideas, refined into…" sits behind the live 3D scene, so the honey
 * pours in front of the words. The headline is server-rendered, and only
 * its last word changes. The pill and the buttons sit above the scene.
 */
export function Hero({ experience }: { experience: string }) {
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0" />

      <div className="pointer-events-none absolute inset-0 z-20">
        <HeroVisual />
      </div>

      <div className="container-page relative flex min-h-[max(100svh,40rem)] flex-col pt-24 pb-8 md:pt-28">
        <div className="relative text-center select-none">
          {/* Small facts on either side of the headline, where there's room. */}
          <div className="absolute inset-x-0 bottom-3 hidden justify-between font-mono text-[11px] leading-relaxed text-faint xl:flex">
            <p className="max-w-40 text-left">
              <span className="block text-coral">Now</span>
              {profile.availability.label}
            </p>
            <p className="max-w-40 text-right">
              <span className="block text-coral">Based in</span>
              {profile.location.split(",")[0]}, <LocalTime />
            </p>
          </div>

          <p className="relative z-30 mx-auto mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-white/10 bg-ink px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-muted uppercase max-[430px]:tracking-normal max-[359px]:gap-x-1.5 max-[359px]:px-2.5 max-[359px]:tracking-tight md:mb-7">
            <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-coral max-[359px]:hidden" />
            <span>{profile.role}</span>
            <span aria-hidden="true">·</span>
            <span>{experience}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{projects.length} products shipped</span>
          </p>

          <h1 id="hero-title" className="display relative z-10">
            <span className="sr-only">
              {profile.name}, {profile.role}: raw ideas, refined into products, platforms, dashboards, payment flows and AI
              assistants.
            </span>
            <span
              aria-hidden="true"
              className="text-fade block pb-[0.1em] text-[clamp(1.375rem,0.85rem+2.2vw,2.75rem)] leading-none font-medium"
            >
              Raw ideas, refined into
            </span>
            <span aria-hidden="true" className="block text-[min(11.4vw,6.5rem)] leading-[1.05] font-bold">
              <RotatingWord words={REFINED_INTO} />
            </span>
          </h1>
        </div>

        {/* Empty space for the honeycomb. The 3D scene measures it and fits inside. */}
        <div data-hive-slot aria-hidden="true" className="min-h-[clamp(16.5rem,30svh,24rem)] flex-1" />

        <div className="relative z-30">
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-wider text-faint uppercase">
                [ 01 / {TOTAL_SECTIONS} ] — {profile.name}
              </p>
              <p className="mt-3 max-w-lg text-body text-pretty text-fg/85">{profile.tagline}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center lg:col-span-6 lg:justify-end">
              <LinkButton href="/contact" size="lg" className="col-span-2">
                Hire me <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/#work" variant="light" size="lg" className="px-4 sm:px-6">
                View work <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </LinkButton>
              <LinkButton
                href={profile.resumePath}
                download={profile.resumeFileName}
                variant="secondary"
                size="lg"
                className="bg-ink px-4 sm:px-6"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Résumé
              </LinkButton>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-6 overflow-hidden border-t border-white/[0.08] pt-5">
            <span className="hidden shrink-0 font-mono text-[11px] tracking-widest text-faint uppercase sm:inline">Stack:</span>
            <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
              {/* Each item carries its own trailing space, so -50% lands exactly on the copy. */}
              <ul className="marquee flex w-max" aria-label="Core stack">
                {[...STACK, ...STACK].map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    aria-hidden={index >= STACK.length}
                    className="pr-12 font-mono text-xs font-semibold tracking-wider text-white/60 uppercase"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
