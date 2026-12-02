import { cn } from "@/lib/utils";

/**
 * A tool's logo from the shared sprite at public/icons/tech.svg (Simple Icons,
 * CC0). One cached file serves every logo, so the HTML stays small. The
 * logos are their owners' trademarks; here they only name the tools used.
 */
export function TechLogo({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className={cn("shrink-0", className)}>
      <use href={`/icons/tech.svg#${id}`} />
    </svg>
  );
}
