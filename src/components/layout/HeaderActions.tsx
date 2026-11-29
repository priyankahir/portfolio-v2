"use client";

import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { SITE_EVENTS, emitSiteEvent } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

const ICON =
  "h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-fg";

const inOrder = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * GitHub, search (⌘K / Ctrl K), "Let's talk" and the menu on smaller screens.
 * The menu stays on the page so it can animate both ways. While it's closed,
 * `inert` hides it from the keyboard and screen readers. See "MOBILE MENU"
 * in globals.css.
 */
export function HeaderActions({ items, github }: { items: NavItem[]; github?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close when the page changes, without rendering the old menu first.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={root} className="flex shrink-0 items-center gap-1">
      {github && (
        <a href={github} target="_blank" rel="me noopener noreferrer" aria-label="GitHub" className={cn(ICON, "hidden sm:grid")}>
          <SocialIcon icon="github" className="h-[18px] w-[18px]" />
        </a>
      )}
      <button
        type="button"
        onClick={() => emitSiteEvent(SITE_EVENTS.palette)}
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        title="Search (Ctrl K or ⌘K)"
        className={cn(ICON, "hidden sm:grid")}
      >
        <Search className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
      <Link
        href="/contact"
        className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-coral px-4 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-[#ff6a47]"
      >
        Let&apos;s talk
        <ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
      </Link>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close menu" : "Open menu"}
        className={cn(ICON, "grid lg:hidden")}
      >
        <span className="menu-icon" data-open={open} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {/* Dims the page. Tapping it only closes the menu, not what's underneath. */}
      <div aria-hidden="true" data-open={open} onClick={() => setOpen(false)} className="menu-scrim lg:hidden" />

      <nav
        id={menuId}
        aria-label="Menu"
        inert={!open}
        data-open={open}
        className="menu-panel absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#0b0b0b] p-2 shadow-[0_24px_48px_-16px_#000] lg:hidden"
      >
        <ul>
          {items.map((item, index) => (
            <li key={item.href} style={inOrder(index)} className="menu-item">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3.5 rounded-2xl px-4 py-3 text-lg font-medium text-fg transition-colors hover:bg-white/[0.06]"
              >
                <span aria-hidden="true" className="topic-dot topic-dot-on" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div
          style={inOrder(items.length)}
          className="menu-item mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-2 sm:hidden"
        >
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              emitSiteEvent(SITE_EVENTS.palette);
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-muted hover:bg-white/[0.06] hover:text-fg"
          >
            <Search className="h-4 w-4" aria-hidden="true" /> Search
          </button>
          {github && (
            <a
              href={github}
              target="_blank"
              rel="me noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-muted hover:bg-white/[0.06] hover:text-fg"
            >
              <SocialIcon icon="github" className="h-4 w-4" /> GitHub
            </a>
          )}
        </div>
      </nav>
    </div>
  );
}
