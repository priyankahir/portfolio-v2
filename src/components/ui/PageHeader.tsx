import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";

/**
 * Header band for the main pages. The breadcrumb already names the page, so
 * there's no extra label. The h1 is the largest text on most of these pages,
 * so it never animates: it paints in its final state.
 */
export function PageHeader({
  title,
  description,
  crumbs,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
}) {
  return (
    <header className="relative border-b border-line pt-28 pb-14 md:pt-36 md:pb-20">
      <div
        aria-hidden="true"
        className="bg-grid mask-fade-y pointer-events-none absolute inset-0 -z-10 opacity-70"
      />
      <div className="container-page">
        <Breadcrumbs crumbs={crumbs} className="mb-5 md:mb-7" />
        <h1 className="display max-w-5xl text-d2 text-fg">{title}</h1>
        {description && <p className="mt-7 max-w-2xl text-lead text-balance text-muted">{description}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </header>
  );
}
