"use client";

import { useState } from "react";
import { NoteRows } from "@/components/blog/NoteRows";
import type { NoteSummary } from "@/lib/notes";
import { cn } from "@/lib/utils";

const ALL = "Everything";

/** The Writing page's list, with a plain text filter above it. */
export function NoteFilter({ notes, categories }: { notes: NoteSummary[]; categories: string[] }) {
  const [active, setActive] = useState(ALL);
  const shown = active === ALL ? notes : notes.filter((note) => note.category === active);

  return (
    <>
      <div
        role="group"
        aria-label="Filter articles by topic"
        // The fade hints that there's more. The space after the last topic lets
        // it scroll clear of the fade.
        className="hide-scrollbar -mx-2 mb-6 flex gap-x-1 overflow-x-auto mask-r-from-[calc(100%-3rem)] pr-12 md:mb-8 md:flex-wrap md:mask-none md:pr-0"
      >
        {[ALL, ...categories].map((topic) => {
          const selected = topic === active;
          const count = topic === ALL ? notes.length : notes.filter((note) => note.category === topic).length;
          return (
            <button
              key={topic}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(topic)}
              className={cn(
                "flex min-h-11 shrink-0 items-center gap-2 px-2 text-small transition-colors duration-300",
                selected ? "text-fg" : "text-faint hover:text-fg"
              )}
            >
              <span aria-hidden="true" className={cn("topic-dot", selected && "topic-dot-on")} />
              {topic}
              <span className="font-mono text-[11px] text-faint">{count}</span>
            </button>
          );
        })}
      </div>

      {/* A new key restarts the reveal, so each topic's rows glide in. */}
      <NoteRows key={active} notes={shown} titleAs="h2" />
      <p role="status" className="sr-only">
        {shown.length} {shown.length === 1 ? "article" : "articles"}
      </p>
    </>
  );
}
