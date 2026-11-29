"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** How long each word stays, in milliseconds. */
const HOLD = 3200;

function Letters({ word, motion }: { word: string; motion?: "word-in" | "word-out" }) {
  return (
    <span className={cn("col-start-1 row-start-1 whitespace-nowrap", motion)}>
      {Array.from(word, (letter, index) => (
        <span key={index} className="word-letter text-honey" style={{ "--l": index } as CSSProperties}>
          {letter === " " ? " " : letter}
        </span>
      ))}
    </span>
  );
}

/**
 * The hero's changing word. Old letters lift away as the new ones settle in,
 * one after another. It only moves and fades them, so nothing else shifts.
 * The first word is server-rendered and doesn't animate. It waits while off
 * screen, and reduced motion keeps the first word.
 */
export function RotatingWord({ words }: { words: string[] }) {
  const root = useRef<HTMLSpanElement>(null);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let onScreen = true;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    observer.observe(node);
    const timer = window.setInterval(() => {
      if (onScreen && !document.hidden) setTurn((current) => current + 1);
    }, HOLD);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <span ref={root} className="grid justify-items-center">
      {turn > 0 && <Letters key={turn - 1} word={words[(turn - 1) % words.length]} motion="word-out" />}
      <Letters key={turn} word={words[turn % words.length]} motion={turn > 0 ? "word-in" : undefined} />
    </span>
  );
}
