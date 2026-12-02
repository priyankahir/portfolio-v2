import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { HeroVisual } from "@/components/home/HeroVisual";
import { RotatingWord } from "@/components/home/RotatingWord";
import { LinkButton } from "@/components/ui/Button";
import { TOTAL_SECTIONS } from "@/data/navigation";
import { profile } from "@/data/profile";

const STACK = ["React.js", "Next.js", "TypeScript", "Node.js", "Express.js", "REST APIs", "MongoDB", "Socket.IO", "TanStack Query", "GitHub Actions", "Claude API"];

/** The first line is the main title. The longest has 32 characters. */
const ROLE_LINES = ["Full Stack Developer", "Application & Production Support", "React.js | Node.js | REST APIs"];

/**
 * The name and a rotating role line sit behind the live 3D scene, so the
 * honey pours in front of the words. The headline is server-rendered, and
 * only the role line changes. The pill and the buttons sit above the scene.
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
          <p className="relative z-30 mx-auto mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl border border-white/10 bg-ink px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-muted uppercase max-[430px]:tracking-normal max-[359px]:gap-x-1.5 max-[359px]:px-2.5 max-[359px]:tracking-tight md:mb-7">
            <span aria-hidden="true" className="live-dot" />
            <span className="text-live">{profile.availability.label}</span>
            <span aria-hidden="true">·</span>
            <span>{experience}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{profile.locationShort}</span>
          </p>

          <h1 id="hero-title" className="display relative z-10">
            <span className="sr-only">
              {profile.name}, {profile.role}. Application &amp; Production Support. React.js, Node.js and REST APIs.
            </span>
            <span
              aria-hidden="true"
              className="text-fade block pb-[0.1em] text-[clamp(1.375rem,0.85rem+2.2vw,2.75rem)] leading-none font-medium"
            >
              {profile.name}
            </span>
            {/* Two lines on phones, one from 640px up. The box always holds the tallest line. */}
            <span aria-hidden="true" className="block text-[min(9vw,2.75rem)] leading-[1.05] font-bold sm:text-[min(5.5vw,4.75rem)]">
              <RotatingWord words={ROLE_LINES} />
            </span>
          </h1>
        </div>

        {/* Empty space for the honeycomb. The 3D scene measures it and fits inside. */}
        <div data-hive-slot aria-hidden="true" className="min-h-[clamp(16.5rem,30svh,24rem)] flex-1" />

        <div className="relative z-30">
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-wider text-faint uppercase">
                [ 01 / {TOTAL_SECTIONS} ] — {profile.location}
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
