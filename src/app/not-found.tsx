import { NotFoundPage, notFoundMetadata } from "@/components/layout/NotFoundPage";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata = notFoundMetadata;

/**
 * Shown for addresses that don't match any page. These skip the (site)
 * layout, so this adds the header and footer itself.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundPage />
    </SiteShell>
  );
}
