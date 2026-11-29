"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CombPreview } from "@/components/home/CombPreview";
import { cn } from "@/lib/utils";

const HeroScene = dynamic(() => import("@/components/home/HeroScene"), { ssr: false });

/**
 * Draws the comb straight away, then loads the WebGL scene when the browser
 * is free. The scene fades in over the matching preview, which then fades
 * out. If WebGL isn't available, or stops working, the preview stays or
 * comes back. The glow starts hidden, or Google would count it as the page's
 * main content instead of the headline.
 * `will-change` keeps each one as its own layer: without it, Chrome redraws
 * the whole area when a fade ends, which froze scrolling for about 300ms.
 */
export function HeroVisual() {
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!window.requestIdleCallback) {
      const timer = window.setTimeout(() => setMount(true), 120);
      return () => window.clearTimeout(timer);
    }
    const idle = window.requestIdleCallback(() => setMount(true), { timeout: 300 });
    return () => window.cancelIdleCallback(idle);
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        aria-hidden="true"
        className={cn(
          "glow-coral absolute top-[58%] left-1/2 h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000 will-change-[opacity]",
          ready ? "opacity-60" : "opacity-0"
        )}
      />
      <CombPreview
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-300 will-change-[opacity]",
          ready ? "opacity-0 delay-500" : "opacity-100"
        )}
      />
      {mount && (
        <div className={cn("absolute inset-0 transition-opacity duration-500 will-change-[opacity]", ready ? "opacity-100" : "opacity-0")}>
          <HeroScene onReady={() => setReady(true)} onLost={() => setReady(false)} />
        </div>
      )}
    </div>
  );
}
