import { SiteShell } from "@/components/layout/SiteShell";

export const revalidate = 86400;

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteShell>{children}</SiteShell>;
}
