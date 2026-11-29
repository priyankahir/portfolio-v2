"use client";

import { useEffect, useRef } from "react";
import { createScene } from "@/components/home/scene/create-scene";

interface HeroSceneProps {
  onReady: () => void;
  onLost: () => void;
}

/** Runs the live 3D scene in scene/create-scene.ts, and stops it when the page changes. */
export default function HeroScene({ onReady, onLost }: HeroSceneProps) {
  const holder = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onLost });

  useEffect(() => {
    const slot = document.querySelector("[data-hive-slot]");
    const hero = slot?.closest("section");
    if (!holder.current || !slot || !hero) return;

    // A new canvas each time, because one can't be used again after it's stopped.
    const canvas = document.createElement("canvas");
    canvas.dataset.scene = "";
    canvas.className = "block h-full w-full";
    holder.current.append(canvas);
    const stop = createScene({
      canvas,
      hero,
      slot,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onReady: () => callbacks.current.onReady(),
      onLost: () => callbacks.current.onLost(),
    });
    return () => {
      stop();
      canvas.remove();
    };
  }, []);

  return <div ref={holder} className="h-full w-full" />;
}
