"use client";

import {
  ArrowRight,
  BookOpen,
  Copy,
  CornerDownLeft,
  Download,
  FileText,
  Hash,
  Home,
  Mail,
  Search,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { homeSections } from "@/data/navigation";
import { profile } from "@/data/profile";
import { downloadResume } from "@/lib/events";
import type { SearchEntry } from "@/lib/search-index";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface Command {
  id: string;
  label: string;
  hint: string;
  group: "Navigate" | "Case studies" | "Writing" | "Actions";
  icon: LucideIcon;
  keywords?: string;
  run: () => void;
}

/** Substring first, then subsequence — "cwv" finds "Core Web Vitals". */
function score(haystack: string, needle: string): number {
  const target = haystack.toLowerCase();
  const query = needle.toLowerCase();
  if (!query) return 1;
  const index = target.indexOf(query);
  if (index === 0) return 3;
  if (index > 0) return 2;
  let cursor = 0;
  for (const char of query) {
    cursor = target.indexOf(char, cursor);
    if (cursor === -1) return 0;
    cursor += 1;
  }
  return 1;
}

/**
 * ⌘K palette. Loaded only when first opened (or warmed on idle), built on a
 * native <dialog> so focus trapping, inert background and Esc come from the
 * browser. The input is an ARIA combobox driving a listbox via
 * aria-activedescendant, so arrow keys never move DOM focus.
 */
export default function CommandPalette({ entries, onClose }: { entries: SearchEntry[]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listId = useId();

  const commands = useMemo<Command[]>(() => {
    const go = (path: string) => () => {
      onClose();
      router.push(path);
    };

    return [
      { id: "home", label: "Home", hint: "/", group: "Navigate", icon: Home, run: go("/") },
      ...homeSections.map<Command>((section) => ({
        id: `section-${section.id}`,
        label: `${section.number} / ${section.label}`,
        hint: `/#${section.id}`,
        group: "Navigate",
        icon: Hash,
        keywords: section.id,
        run: go(`/#${section.id}`),
      })),
      { id: "projects", label: "All case studies", hint: "/projects", group: "Navigate", icon: Sparkles, run: go("/projects") },
      { id: "blog", label: "Writing", hint: "/blog", group: "Navigate", icon: BookOpen, keywords: "blog articles", run: go("/blog") },
      { id: "resume", label: "Résumé", hint: "/resume", group: "Navigate", icon: FileText, keywords: "cv resume", run: go("/resume") },
      { id: "contact", label: "Contact", hint: "/contact", group: "Navigate", icon: Mail, keywords: "hire email", run: go("/contact") },
      ...entries.map<Command>(({ href, ...entry }) => ({
        ...entry,
        icon: entry.group === "Writing" ? BookOpen : ArrowRight,
        run: go(href),
      })),
      {
        id: "copy-email",
        label: "Copy email address",
        hint: profile.email,
        group: "Actions",
        icon: Copy,
        keywords: "mail contact clipboard",
        run: () => {
          onClose();
          navigator.clipboard
            .writeText(profile.email)
            .then(() => toast("Email copied to clipboard"))
            .catch(() => toast("Couldn't access the clipboard", "error"));
        },
      },
      {
        id: "resume-pdf",
        label: "Download résumé (PDF)",
        hint: profile.resumeFileName,
        group: "Actions",
        icon: Download,
        keywords: "cv pdf",
        run: () => {
          onClose();
          downloadResume(profile.resumePath, profile.resumeFileName);
        },
      },
    ];
  }, [entries, onClose, router]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return commands;
    return commands
      .map((command) => ({
        command,
        rank: score(`${command.label} ${command.hint} ${command.keywords ?? ""}`, trimmed),
      }))
      .filter((entry) => entry.rank > 0)
      .sort((a, b) => b.rank - a.rank)
      .map((entry) => entry.command);
  }, [commands, query]);

  // Open as a modal on mount; restore focus to the trigger on close.
  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => previous?.focus?.();
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const count = Math.max(1, results.length);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % count);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + count) % count);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(count - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      results[active]?.run();
    }
  };

  const groups = useMemo(() => {
    const map = new Map<string, { command: Command; index: number }[]>();
    results.forEach((command, index) => {
      const bucket = map.get(command.group) ?? [];
      bucket.push({ command, index });
      map.set(command.group, bucket);
    });
    return [...map.entries()];
  }, [results]);

  const optionId = (index: number) => `${listId}-option-${index}`;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Clicks on the backdrop land on the <dialog> element itself.
        if (event.target === dialogRef.current) onClose();
      }}
      className="palette m-0 mx-auto mt-[12vh] w-[min(100%-2rem,40rem)] max-w-none overflow-visible bg-transparent p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-[2px]"
    >
      <div
        className="enter overflow-hidden rounded-2xl border border-line-strong bg-[#0b0b0b] shadow-[var(--shadow-pop)]"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-faint" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Jump to a section, case study or action…"
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(active) : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-body text-fg outline-none placeholder:text-faint"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint sm:block">
            ESC
          </kbd>
        </div>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Commands"
          className="max-h-[min(60vh,26rem)] overflow-y-auto p-2"
        >
          {results.length === 0 && (
            <li role="presentation" className="px-3 py-10 text-center font-mono text-xs text-faint">
              No matches for “{query}”
            </li>
          )}
          {groups.map(([group, entries]) => (
            <li key={group} role="presentation">
              <p aria-hidden="true" className="label px-3 pt-3 pb-2">
                {group}
              </p>
              <ul role="group" aria-label={group}>
                {entries.map(({ command, index }) => {
                  const selected = index === active;
                  const Icon = command.icon;
                  return (
                    <li
                      key={command.id}
                      id={optionId(index)}
                      role="option"
                      aria-selected={selected}
                      data-index={index}
                      onMouseMove={() => setActive(index)}
                      onClick={command.run}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5",
                        selected ? "bg-primary-soft" : "hover:bg-surface-hover"
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn("h-4 w-4 shrink-0", selected ? "text-primary" : "text-faint")}
                      />
                      <span className="min-w-0 flex-1 truncate text-small text-fg">{command.label}</span>
                      <span className="hidden truncate font-mono text-[11px] text-faint sm:block">
                        {command.hint}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[10px] text-faint">
          <span className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> select
            </span>
          </span>
          <span aria-live="polite">{results.length} results</span>
        </div>
      </div>
    </dialog>
  );
}
