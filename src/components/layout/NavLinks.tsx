"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

/** Desktop links. The page, or the home section, you're on is highlighted. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    // A thin band a third of the way down decides which section you're in.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSection(entry.target.id);
        }
      },
      { rootMargin: "-33% 0px -66% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const active = item.sectionId
            ? pathname === "/" && section === item.sectionId
            : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? (item.sectionId ? "location" : "page") : undefined}
                className={cn(
                  "block rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                  active ? "bg-white/10 text-fg" : "text-muted hover:text-fg"
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
