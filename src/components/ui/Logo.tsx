import { useId } from "react";
import { BRAND, LOGO_PATHS, LOGO_RADIUS, LOGO_STROKE, LOGO_VIEWBOX } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * "PB" monogram: coral tile, ink letters. Inside a `.group`, hovering
 * re-draws the letters stroke by stroke (`.logo-draw` in globals.css).
 * Decorative unless a `title` is passed.
 */
export function Logo({ className, title }: { className?: string; title?: string }) {
  const id = `pb-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className={cn("logo-draw h-8 w-8 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-tile`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={BRAND.from} />
          <stop offset="1" stopColor={BRAND.to} />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx={LOGO_RADIUS} fill={`url(#${id}-tile)`} />
      <g fill="none" stroke={BRAND.ink} strokeWidth={LOGO_STROKE} strokeLinecap="round" strokeLinejoin="round">
        {LOGO_PATHS.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}
