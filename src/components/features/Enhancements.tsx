"use client";

import dynamic from "next/dynamic";
import type { SearchEntry } from "@/lib/search-index";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/features/Toaster";
import { SITE_EVENTS } from "@/lib/events";

/*
 * The always-on client island, kept deliberately light: native scrolling
 * (no scroll hijacking), no cursor effects. It only does
 *  - scroll reveals (one IntersectionObserver → data-in)
 *  - the ⌘K command palette, loaded on first use
 */
const CommandPalette = dynamic(() => import("@/components/features/CommandPalette"), { ssr: false });

function setupReveals() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-in", "");
        io.unobserve(entry.target);
      }
    },
    // Starts well before something scrolls into view, so it's already there.
    { rootMargin: "0px 0px 35% 0px" }
  );
  const scan = (root: ParentNode) =>
    root.querySelectorAll("[data-reveal]:not([data-in])").forEach((node) => io.observe(node));
  scan(document);
  const mo = new MutationObserver((records) => {
    for (const record of records)
      record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        if (node.matches("[data-reveal]:not([data-in])")) io.observe(node);
        scan(node);
      });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    io.disconnect();
    mo.disconnect();
  };
}

export function Enhancements({ search }: { search: SearchEntry[] }) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-enhanced", "");
    return setupReveals();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    const open = () => setPaletteOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(SITE_EVENTS.palette, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(SITE_EVENTS.palette, open);
    };
  }, []);

  return (
    <>
      {paletteOpen && <CommandPalette entries={search} onClose={() => setPaletteOpen(false)} />}
      <Toaster />
    </>
  );
}
