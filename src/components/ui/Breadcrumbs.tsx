import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  path: string;
}

/** Where this page sits in the site. Every link is at least 44px tall and wide. */
export function Breadcrumbs({ crumbs, className }: { crumbs: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="label flex flex-wrap items-center gap-x-2">
        {crumbs.map((crumb, index) => {
          const current = index === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {current ? (
                <span aria-current="page" className="text-muted">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className={cn(
                    "inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-primary",
                    // "Home" is narrower than 44px, so close up the space after it.
                    index === 0 ? "-mr-2" : "justify-center"
                  )}
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
