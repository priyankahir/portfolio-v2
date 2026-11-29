import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TagProps {
  children: ReactNode;
  className?: string;
  tone?: "default" | "primary" | "ai" | "outline";
  size?: "sm" | "md";
}

const TONES: Record<NonNullable<TagProps["tone"]>, string> = {
  default: "border-line bg-surface text-muted",
  primary: "border-primary/30 bg-primary-soft text-primary",
  ai: "border-ai/30 bg-ai-soft text-ai",
  outline: "border-line bg-transparent text-faint",
};

export function Tag({ children, className, tone = "default", size = "sm" }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-mono leading-none whitespace-nowrap",
        size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Renders a stack list, collapsing the overflow into a "+N" chip. */
export function TagList({
  items,
  max,
  tone = "default",
  className,
}: {
  items: string[];
  max?: number;
  tone?: TagProps["tone"];
  className?: string;
}) {
  const visible = max ? items.slice(0, max) : items;
  const overflow = max ? items.length - visible.length : 0;

  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {visible.map((item) => (
        <li key={item}>
          <Tag tone={tone}>{item}</Tag>
        </li>
      ))}
      {overflow > 0 && (
        <li>
          <Tag tone="outline">
            +{overflow}
            <span className="sr-only"> more</span>
          </Tag>
        </li>
      )}
    </ul>
  );
}

/** Keyboard key cap. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-line-strong bg-surface px-1 font-mono text-[10px] leading-none text-muted",
        className
      )}
    >
      {children}
    </kbd>
  );
}
