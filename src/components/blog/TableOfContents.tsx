"use client";

import { useMemo } from "react";
import { useMounted } from "@/hooks/useMounted";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import type { NoteHeading } from "@/lib/notes";
import { cn } from "@/lib/utils";

/** The article's sections. Their cells fill with honey as you read. */
export function TableOfContents({ headings }: { headings: NoteHeading[] }) {
  const ids = useMemo(() => headings.map((heading) => heading.id), [headings]);
  const active = useScrollSpy(ids);
  // Headings are rendered by a sibling, so only trust the spy after hydration.
  const ready = useMounted();

  if (headings.length < 2) return null;
  const reached = ready && active ? ids.indexOf(active) : -1;

  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <div className="sticky top-28">
        <p className="mb-5 font-mono text-[10px] tracking-widest text-faint uppercase">In this note</p>
        <ol className="space-y-4">
          {headings.map((heading, index) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={index === reached ? "location" : undefined}
                className={cn(
                  "grid grid-cols-[0.75rem_minmax(0,1fr)] gap-x-3 text-sm leading-snug transition-colors duration-500",
                  index === reached ? "text-fg" : "text-faint hover:text-fg"
                )}
              >
                <span aria-hidden="true" className={cn("topic-dot mt-[0.3em]", index <= reached && "topic-dot-on")} />
                {heading.text}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
