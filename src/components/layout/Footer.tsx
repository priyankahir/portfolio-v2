import { ArrowRight, ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { LocalTime } from "@/components/layout/LocalTime";
import { Logo } from "@/components/ui/Logo";
import { NotOnPage } from "@/components/layout/NotOnPage";
import { TOTAL_SECTIONS, navItems } from "@/data/navigation";
import { profile } from "@/data/profile";

/** The header's links, plus the pages it reaches in other ways. */
const LINKS = [
  ...navItems,
  { label: "Case studies", href: "/projects" },
  { label: "Contact", href: "/contact" },
];
const PROFILES = profile.socials.filter(({ icon }) => icon === "github" || icon === "linkedin");

const FOOTER_LINK =
  "inline-flex min-h-11 items-center gap-1.5 text-small text-muted transition-colors hover:text-fg pointer-coarse:min-w-11";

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
 * then a compact dark footer with the links. The contact page already says
 * the same thing, so it skips the call to action.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="border-t border-white/[0.06] bg-ink pt-10 md:pt-14 print:hidden">
      <div className="container-page">
        <NotOnPage path="/contact">
          <div className="relative overflow-hidden rounded-3xl bg-coral p-7 text-ink sm:p-8 lg:px-11 lg:py-9">
            <HexRings />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase">[ 09 / {TOTAL_SECTIONS} ] Contact</p>
                <h2 id="contact-title" className="display mt-4 text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] leading-[1.05]">
                  Hiring, or building something? Let&apos;s talk.
                </h2>
                <p className="mt-3 text-body text-pretty">
                  Tell me about the role or the idea. I usually reply within a day.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                <Link
                  href="/contact"
                  className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-ink px-6 text-small font-medium text-fg transition-colors hover:bg-[#222] focus-visible:outline-ink"
                >
                  Let&apos;s talk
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

        </NotOnPage>

        <div className="flex flex-col gap-4 py-8 xl:flex-row xl:items-center xl:justify-between">
          <Link href="/" className="group inline-flex items-center gap-3">
            <Logo className="h-9 w-9" />
            <span className="leading-tight">
              <span className="block text-body font-medium text-fg">{profile.name}</span>
              <span className="block text-small text-muted">{profile.role}</span>
            </span>
          </Link>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap sm:gap-x-6">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={FOOTER_LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {PROFILES.map((social) => (
                <li key={social.label}>
                  <a href={social.url} target="_blank" rel="me noopener noreferrer" className={FOOTER_LINK}>
                    {social.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.08] py-2 text-xs text-faint">
          <p>
            © {year} {profile.name}
          </p>
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-coral" />
            <span>
              Ahmedabad, <LocalTime /> IST
            </span>
          </p>
          <a href="#main" className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-fg">
            Back to top <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
