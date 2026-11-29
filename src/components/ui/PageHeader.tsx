import Link from "next/link";
import type { ReactNode } from "react";

interface Crumb {
  name: string;
  path: string;
}

/**
 * Header band for every non-home route. The h1 is the LCP element on most of
 * these pages, so it is never animated — it paints in its final state.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <header
      data-inspect="PageHeader"
      className="relative border-b border-line pt-32 pb-16 md:pt-44 md:pb-24"
    >
      <div
        aria-hidden="true"
        className="bg-grid mask-fade-y pointer-events-none absolute inset-0 -z-10 opacity-70"
      />
      <div className="container-page">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="label flex flex-wrap items-center gap-2">
              {crumbs.map((crumb, index) => (
                <li key={crumb.path} className="flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {index === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-muted">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link href={crumb.path} className="transition-colors hover:text-primary">
                      {crumb.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="grid-12 gap-y-6">
          <p className="label col-span-12 md:col-span-3 md:pt-4">{eyebrow}</p>
          <div className="col-span-12 md:col-span-9">
            <h1 className="display text-d2 text-fg">{title}</h1>
            {description && (
              <p className="mt-7 max-w-2xl text-lead text-muted">{description}</p>
            )}
            {children && <div className="mt-10">{children}</div>}
          </div>
        </div>
      </div>
    </header>
  );
}
