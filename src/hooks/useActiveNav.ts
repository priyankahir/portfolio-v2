"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/types";

/**
 * Which header link matches where you are. On the home page it follows the
 * section you're reading, and nothing is highlighted in sections without a
 * link. On other pages it follows the address, so "Work" covers case studies.
 *
 * Returns the `aria-current` value for a link, or undefined if it's inactive.
 */
export function useActiveNav() {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    // A thin band a third of the way down decides which section you're in.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (entry.isIntersecting) setSection(id);
          // Leaving a section clears it, unless the next one is already set.
          else setSection((current) => (current === id ? null : current));
        }
      },
      { rootMargin: "-33% 0px -66% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      setSection(null);
    };
  }, [pathname]);

  return (item: NavItem): "page" | "location" | "true" | undefined => {
    if (pathname === "/") return item.sectionId && item.sectionId === section ? "location" : undefined;
    const page = item.page ?? (item.sectionId ? null : item.href);
    if (!page || (pathname !== page && !pathname.startsWith(`${page}/`))) return undefined;
    return pathname === item.href ? "page" : "true";
  };
}
