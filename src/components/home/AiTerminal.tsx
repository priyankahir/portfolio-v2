"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Kind = "prompt" | "dim" | "add" | "del" | "ok" | "me";

/** An illustrative pair-programming session — the kind of task handed to Claude Code. */
const SCRIPT: { kind: Kind; text: string }[] = [
  { kind: "prompt", text: "make PriceTable re-render one row per price update, not the whole table" },
  { kind: "dim", text: "● reading src/features/pricing/PriceTable.tsx · usePrices.ts" },
  { kind: "dim", text: "● plan: select each row's price by sku · memo the row · add a render-count test" },
  { kind: "del", text: "-  const { prices } = usePricesStore()" },
  { kind: "add", text: "+  const price = usePrice(row.sku)" },
  { kind: "add", text: "+  export const PriceRow = memo(PriceRowImpl)" },
  { kind: "ok", text: "✓ 14 tests passed · lint clean · types clean" },
  { kind: "me", text: "→ me: read the diff, tightened the selector, shipped." },
];

const COLORS: Record<Kind, string> = {
  prompt: "text-fg",
  dim: "text-faint",
  add: "text-emerald-400",
  del: "text-danger",
  ok: "text-ai",
  me: "text-coral",
};

/**
 * Types the prompt, then streams the agent's steps line by line, holds, and
 * loops — only while on screen. Reduced motion shows the finished session.
 */
export function AiTerminal() {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(0);
  const [lines, setLines] = useState(0);
  const [visible, setVisible] = useState(false);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (reduce.current) {
          // No animation: show the finished session once it's on screen.
          setTyped(SCRIPT[0].text.length);
          setLines(SCRIPT.length);
          observer.disconnect();
          return;
        }
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prompt = SCRIPT[0].text;
    let timer: number;
    if (typed < prompt.length) {
      timer = window.setTimeout(() => setTyped((count) => count + 1), 26);
    } else if (lines < SCRIPT.length) {
      timer = window.setTimeout(() => setLines((count) => Math.max(count, 1) + 1), lines === 0 ? 300 : 520);
    } else {
      timer = window.setTimeout(() => {
        setTyped(0);
        setLines(0);
      }, 4200);
    }
    return () => window.clearTimeout(timer);
  }, [visible, typed, lines]);

  const typing = typed < SCRIPT[0].text.length;

  return (
    <div ref={root} className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b0b] shadow-2xl">
      <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-3">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </span>
        <span className="flex-1 text-center font-mono text-[11px] text-faint">claude — ~/stockpilot</span>
        <span className="rounded-full border border-ai/30 px-2 py-0.5 font-mono text-[11px] tracking-wider text-ai uppercase">
          illustrative
        </span>
      </div>
      <div className="min-h-[16.5rem] space-y-1.5 p-5 font-mono text-[12px] leading-relaxed md:text-[13px]" role="group" aria-label="Illustrative AI-assisted coding session">
        <p className={COLORS.prompt}>
          <span aria-hidden="true" className="mr-2 text-coral">claude ›</span>
          {SCRIPT[0].text.slice(0, typed)}
          {typing && <span aria-hidden="true" className="caret" />}
        </p>
        {SCRIPT.slice(1, lines).map((line, index) => (
          <p key={index} className={cn("enter", COLORS[line.kind])}>
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}
