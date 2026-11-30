"use client";

import Link from "next/link";
import { useActiveNav } from "@/hooks/useActiveNav";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

/** Desktop links. The page, or the home section, you're on is highlighted. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const current = useActiveNav();

  return (
    <nav aria-label="Primary" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current(item)}
              className={cn(
                "flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors duration-200 xl:px-3.5",
                current(item) ? "bg-white/10 text-fg" : "text-muted hover:text-fg"
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
