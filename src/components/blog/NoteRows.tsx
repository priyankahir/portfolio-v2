import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { HexGlyph } from "@/components/blog/HexGlyph";
import type { NoteSummary } from "@/lib/notes";
import { cn, formatDate } from "@/lib/utils";

interface NoteRowsProps {
  notes: NoteSummary[];
  /** h2 on the Writing page, h3 inside a section that already has an h2. */
  titleAs?: "h2" | "h3";
  /** Smaller rows without the summary, for lists inside other pages. */
  compact?: boolean;
  className?: string;
}

/**
 * Articles as slim rows, not cards. Each has its own honeycomb mark. On
 * hover its cells light up in turn, and the other rows step back.
 */
export function NoteRows({ notes, titleAs: Title = "h3", compact = false, className }: NoteRowsProps) {
  return (
    <ol className={cn("notes border-t border-white/[0.1]", className)}>
      {notes.map((note, index) => (
        <li
          key={note.slug}
          data-reveal
          style={{ "--i": Math.min(index, 5) } as CSSProperties}
          className="note group relative border-b border-white/[0.1]"
        >
          <div
            className={cn(
              "note-body grid items-center gap-x-5 md:gap-x-10",
              compact
                ? "grid-cols-[2.75rem_minmax(0,1fr)_auto] py-5 md:grid-cols-[3.5rem_minmax(0,1fr)_auto]"
                : "grid-cols-[3.5rem_minmax(0,1fr)] py-7 md:grid-cols-[6.5rem_minmax(0,1fr)_auto] md:py-9"
            )}
          >
            <HexGlyph name={note.slug} lit={note.sections} className="w-full self-start md:self-center" />

            <div className="note-text min-w-0">
              <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-faint">
                <span className="text-coral">{note.category}</span>
                <span>{note.readingMinutes} min read</span>
                {!compact && <time dateTime={note.publishedAt}>{formatDate(note.publishedAt)}</time>}
              </p>
              <Title
                className={cn(
                  "mt-2 font-semibold tracking-tight text-balance text-fg transition-colors duration-300 group-hover:text-coral",
                  compact
                    ? "text-body leading-snug md:text-[1.25rem]"
                    : "text-[clamp(1.25rem,0.95rem+1.35vw,2.125rem)] leading-[1.15]"
                )}
              >
                <Link
                  href={`/blog/${note.slug}`}
                  className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary"
                >
                  {note.title}
                </Link>
              </Title>
              {!compact && <p className="mt-3 line-clamp-2 max-w-2xl text-small text-muted">{note.excerpt}</p>}
            </div>

            <ArrowUpRight
              aria-hidden="true"
              className={cn(
                "h-5 w-5 text-faint transition-[color,transform] duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-coral",
                !compact && "hidden md:block md:h-7 md:w-7"
              )}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
