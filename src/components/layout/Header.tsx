import Link from "next/link";
import { HeaderActions } from "@/components/layout/HeaderActions";
import { NavLinks } from "@/components/layout/NavLinks";
import { Logo } from "@/components/ui/Logo";
import { navItems } from "@/data/navigation";
import { profile } from "@/data/profile";

/**
 * A floating bar: name, links, actions. It uses a solid background rather
 * than a backdrop blur, which would be redrawn on every frame of scrolling.
 */
export function Header() {
  const github = profile.socials.find((social) => social.icon === "github")?.url;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 print:hidden">
      <div className="pointer-events-auto relative mx-auto flex h-14 max-w-[76rem] items-center justify-between gap-4 rounded-full border border-white/[0.12] bg-[#0b0b0b] pr-2 pl-2.5 shadow-[0_10px_30px_-12px_#000]">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 rounded-full pr-2">
          <Logo className="h-9 w-9" />
          <span className="hidden truncate text-[15px] font-semibold tracking-tight text-fg min-[420px]:block">
            {profile.name}
          </span>
          <span className="sr-only min-[420px]:hidden">{profile.name}</span>
          <span className="sr-only">, home</span>
        </Link>

        <NavLinks items={navItems} />
        <HeaderActions items={navItems} github={github} />
      </div>
    </header>
  );
}
