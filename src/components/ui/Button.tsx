import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  // Coral fill, ink text (6.1:1).
  primary: "bg-coral text-ink border-coral hover:bg-[#ff6a47]",
  // Paper fill — the hero's "View work" button; turns coral on hover.
  light: "bg-fg text-ink border-fg hover:bg-coral hover:border-coral",
  secondary: "bg-white/[0.02] text-fg border-white/15 hover:border-white/40",
  ghost: "bg-transparent text-muted border-transparent hover:text-fg",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-[11px] pointer-coarse:h-11",
  md: "h-11 px-5 text-[11px]",
  lg: "h-12 px-6 text-[11px]",
};

const BASE =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md border font-mono font-semibold uppercase tracking-[0.15em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-55";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps & ComponentProps<"button">;
type LinkButtonProps = CommonProps & {
  href: string;
  external?: boolean;
  download?: string | boolean;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;

export function Button({ variant = "primary", size = "md", className, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  children,
  href,
  external,
  download,
  ...props
}: LinkButtonProps) {
  const isExternal = external ?? /^https?:\/\//.test(href);
  const classes = cn(BASE, VARIANTS[variant], SIZES[size], className);

  if (isExternal || download) {
    return (
      <a
        href={href}
        className={classes}
        {...(download ? { download } : {})}
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
