"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** How long each line stays, in milliseconds. */
const HOLD = 3200;

/**
 * One line, letter by letter. Words stay whole: the line can only wrap
 * between them (on narrow screens), never inside one. "&" and "|" stay on
 * the line of the word before them.
 */
function Letters({ line, motion, sizer }: { line: string; motion?: "word-in" | "word-out"; sizer?: boolean }) {
  let index = 0;
  const words = line.replace(/ ([&|])/g, "\u00a0$1").split(" ");
  return (
    <span className={cn("col-start-1 row-start-1 self-center", sizer && "invisible", motion)}>
      {words.map((word, position) => (
        <span key={position}>
          {position > 0 && " "}
          <span className="whitespace-nowrap">
            {Array.from(word, (letter) => (
              <span key={index} className={cn("word-letter", !sizer && "text-honey")} style={{ "--l": index++ } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * The hero's changing line. Old letters lift away as the new ones settle in,
 * one after another. It only moves and fades them, and the box keeps the
 * height of the tallest line, so nothing else shifts. The first line is
 * server-rendered and doesn't animate. It waits while off screen, and
 * reduced motion keeps the first line.
 */
export function RotatingWord({ words, className }: { words: string[]; className?: string }) {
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
    <span ref={root} className={cn("grid justify-items-center", className)}>
      {/* Invisible copies of every line hold the box at the tallest one. */}
      {words.map((line) => (
        <Letters key={`size-${line}`} line={line} sizer />
      ))}
      {turn > 0 && <Letters key={turn - 1} line={words[(turn - 1) % words.length]} motion="word-out" />}
      <Letters key={turn} line={words[turn % words.length]} motion={turn > 0 ? "word-in" : undefined} />
    </span>
  );
}
