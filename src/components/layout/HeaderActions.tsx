"use client";

import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { useActiveNav } from "@/hooks/useActiveNav";
import { SITE_EVENTS, emitSiteEvent } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { NavItem, SocialLink } from "@/types";

const ICON =
  "h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-fg";

const inOrder = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Profiles, search (⌘K / Ctrl K), "Let's talk" and the menu on smaller screens.
 * The menu stays on the page so it can animate both ways. While it's closed,
 * `inert` hides it from the keyboard and screen readers. See "MOBILE MENU"
 * in globals.css.
 *
 * While it's open, focus moves into it, and the page behind can't be
 * scrolled or reached. Closing it returns focus to the menu button.
 */
export function HeaderActions({ items, socials }: { items: NavItem[]; socials: SocialLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const current = useActiveNav();
  const onContact = pathname === "/contact";

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  // Close when the page changes, without rendering the old menu first.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const trigger = button.current;
    const behind = document.querySelectorAll<HTMLElement>("body > main, body > footer, body > a");
    behind.forEach((node) => (node.inert = true));
    document.documentElement.classList.add("menu-open");
    menu.current?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger?.focus({ preventScroll: true });
    };
    // Wide screens have no menu, so close it if the window grows.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((node) => (node.inert = false));
      document.documentElement.classList.remove("menu-open");
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={root} className="flex shrink-0 items-center gap-1">
      {socials.map((social) => (
        <a
          key={social.label}
          href={social.url}
          target="_blank"
          rel="me noopener noreferrer"
          aria-label={social.label}
          className={cn(ICON, "hidden sm:grid")}
        >
          <SocialIcon icon={social.icon} className="h-[18px] w-[18px]" />
        </a>
      ))}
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
        aria-current={onContact ? "page" : undefined}
        className={cn(
          "inline-flex h-11 items-center gap-1.5 rounded-full bg-coral px-4 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-[#ff6a47] sm:ml-1",
          // Shows it's the current page, like the highlighted links.
          onContact && "ring-2 ring-coral/60 ring-offset-2 ring-offset-[#0b0b0b]"
        )}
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
      <div aria-hidden="true" data-open={open} onClick={close} className="menu-scrim lg:hidden" />

      <nav
        ref={menu}
        id={menuId}
        aria-label="Menu"
        inert={!open}
        data-open={open}
        className="menu-panel absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#0b0b0b] p-2 shadow-[0_24px_48px_-16px_#000] lg:hidden"
      >
        {/* Wider screens have a search button in the header. */}
        <div style={inOrder(0)} className="menu-item mb-1 sm:hidden">
          <button
            type="button"
            onClick={() => {
              // Focus returns to the menu button when search closes.
              close();
              emitSiteEvent(SITE_EVENTS.palette);
            }}
            className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.03] px-4 text-left text-body text-muted transition-colors hover:text-fg"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" /> Search projects and articles
          </button>
        </div>
        <ul>
          {items.map((item, index) => (
            <li key={item.href} style={inOrder(index + 1)} className="menu-item">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={current(item)}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl px-4 py-3 text-lg font-medium text-fg transition-colors hover:bg-white/[0.06]",
                  current(item) && "bg-white/[0.08]"
                )}
              >
                <span aria-hidden="true" className="topic-dot topic-dot-on" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div
          style={inOrder(items.length + 1)}
          className="menu-item mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-2 sm:hidden"
        >
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.url}
              target="_blank"
              rel="me noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-muted hover:bg-white/[0.06] hover:text-fg"
            >
              <SocialIcon icon={social.icon} className="h-4 w-4" /> {social.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
