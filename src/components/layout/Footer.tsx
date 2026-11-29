import { ArrowRight, ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { LocalTime } from "@/components/layout/LocalTime";
import { Logo } from "@/components/ui/Logo";
import { TOTAL_SECTIONS } from "@/data/navigation";
import { profile } from "@/data/profile";

const linkedin = profile.socials.find((social) => social.icon === "linkedin");

const LINKS = [
  { label: "Skills", href: "/#skills" },
  { label: "AI", href: "/#ai" },
  { label: "Case studies", href: "/projects" },
  { label: "Writing", href: "/blog" },
  { label: "Résumé", href: "/resume" },
  { label: "Contact us", href: "/contact" },
];

const FOOTER_LINK = "inline-flex items-center gap-1.5 py-1.5 text-small text-muted transition-colors hover:text-fg";

/** Slowly turning hexagons: the hive motif, kept small and quiet. */
function HexRings() {
  return (
    <svg
      aria-hidden="true"
      className="hex-turn pointer-events-none absolute -top-40 -right-40 h-[24rem] w-[24rem] opacity-[0.14] lg:-top-48 lg:right-[22rem]"
      viewBox="-200 -200 400 400"
      fill="none"
      stroke="#050505"
    >
      {Array.from({ length: 7 }, (_, ring) => {
        const radius = 24 + ring * 26;
        const points = Array.from({ length: 6 }, (_, corner) => {
          const angle = (Math.PI / 3) * corner;
          return `${(radius * Math.cos(angle)).toFixed(2)},${(radius * Math.sin(angle)).toFixed(2)}`;
        }).join(" ");
        return <polygon key={ring} points={points} strokeWidth={2.5} />;
      })}
    </svg>
  );
}

/**
 * Site-wide footer, "[ 09 / 09 ] CONTACT": one slim coral call to action,
 * then a compact dark footer with the links.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" aria-labelledby="contact-title" className="border-t border-white/[0.06] bg-ink pt-10 md:pt-14 print:hidden">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-coral p-7 text-ink sm:p-8 lg:px-11 lg:py-9">
          <HexRings />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase">[ 09 / {TOTAL_SECTIONS} ] Contact</p>
              <h2 id="contact-title" className="display mt-4 text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] leading-[1.05]">
                Got an idea? Let&apos;s ship it.
              </h2>
              <p className="mt-3 text-body text-pretty">
                Hiring, or building something new? Tell me about it. I usually reply within a day.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Link
                href="/contact"
                className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-ink px-6 text-small font-medium text-fg transition-colors hover:bg-[#222] focus-visible:outline-ink"
              >
                Contact us
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-ink bg-coral px-6 text-small font-medium transition-colors hover:bg-ink hover:text-fg focus-visible:outline-ink"
              >
                <Mail className="h-4 w-4" aria-hidden="true" /> Email me
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <Link href="/" className="group inline-flex items-center gap-3">
            <Logo className="h-9 w-9" />
            <span className="leading-tight">
              <span className="block text-body font-medium text-fg">{profile.name}</span>
              <span className="block text-small text-muted">{profile.role}</span>
            </span>
          </Link>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap sm:gap-x-7">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={FOOTER_LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {linkedin && (
                <li>
                  <a href={linkedin.url} target="_blank" rel="me noopener noreferrer" className={FOOTER_LINK}>
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.08] py-4 text-xs text-faint">
          <p>
            © {year} {profile.name}
          </p>
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-coral" />
            <span>
              Ahmedabad, <LocalTime /> IST
            </span>
          </p>
          <a href="#main" className="inline-flex items-center gap-1.5 py-1 transition-colors hover:text-fg">
            Back to top <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
