import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** A small comb of 19 cells, as [column, row] positions. */
const CELLS: [number, number][] = [];
for (let q = -2; q <= 2; q++) {
  for (let r = -2; r <= 2; r++) {
    if (Math.abs(q + r) <= 2) CELLS.push([q, r]);
  }
}

const SIZE = 10;

/** One pointed-top hexagon. `scale` leaves a gap between neighbours. */
function hexagon([q, r]: [number, number], scale: number) {
  const cx = SIZE * Math.sqrt(3) * (q + r / 2);
  const cy = SIZE * 1.5 * r;
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = (Math.PI / 3) * corner - Math.PI / 2;
    return `${(cx + SIZE * scale * Math.cos(angle)).toFixed(2)},${(cy + SIZE * scale * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

const touching = ([aq, ar]: [number, number], [bq, br]: [number, number]) => {
  const dq = bq - aq;
  const dr = br - ar;
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) === 1;
};

/** The same name always gives the same numbers, on the server and in the browser. */
function numbersFrom(name: string) {
  let state = 2166136261;
  for (const letter of name) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  return (limit: number) => {
    state = Math.imul(state ^ (state >>> 15), 2246822507) + 0x9e3779b9;
    return ((state ^ (state >>> 13)) >>> 0) % limit;
  };
}

/** Picks `count` joined-up cells. Each article's name gives its own shape. */
function trail(name: string, count: number) {
  const next = numbersFrom(name);
  const path = [CELLS[next(CELLS.length)]];
  while (path.length < Math.min(count, CELLS.length)) {
    const open = CELLS.filter((cell) => !path.includes(cell));
    const ahead = open.filter((cell) => touching(cell, path[path.length - 1]));
    const choices = ahead.length > 0 ? ahead : open.filter((cell) => path.some((used) => touching(cell, used)));
    path.push(choices[next(choices.length)]);
  }
  return path;
}

interface HexGlyphProps {
  name: string;
  /** How many cells to light: one for each section of the article. */
  lit: number;
  className?: string;
}

/** An article's own honeycomb mark. See "FIELD NOTES" in globals.css. */
export function HexGlyph({ name, lit, className }: HexGlyphProps) {
  return (
    <svg viewBox="-46 -42 92 84" aria-hidden="true" className={cn("hex-glyph", className)}>
      {CELLS.map((cell) => (
        <polygon key={cell.join()} points={hexagon(cell, 0.86)} className="hex-glyph-cell" />
      ))}
      {trail(name, lit).map((cell, order) => (
        <polygon
          key={`lit-${cell.join()}`}
          points={hexagon(cell, 0.86)}
          className="hex-glyph-lit"
          style={{ "--c": order } as CSSProperties}
        />
      ))}
    </svg>
  );
}
