import { profile } from "@/data/profile";

/**
 * Canonical origin for the deployed site.
 * Set `NEXT_PUBLIC_SITE_URL` in the environment (Vercel sets it per-deployment)
 * so canonical URLs, sitemaps and OG image paths resolve correctly.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://priyankbaldaniya.vercel.app"
).replace(/\/$/, "");

export const siteConfig = {
  url: siteUrl,
  name: profile.name,
  shortName: "Priyank B.",
  // Kept under ~60 characters so search results don't truncate it.
  title: `${profile.name} — ${profile.role}`,
  description:
    "Priyank Baldaniya, MERN stack developer in Ahmedabad, India. Production SaaS: Express APIs, MongoDB, payments, real-time and AI features, and fast React UIs.",
  locale: "en_IN",
  language: "en",
  themeColor: {
    light: "#f5f3ee",
    dark: "#0a0b0d",
  },
  keywords: [
    "Priyank Baldaniya",
    "MERN stack developer",
    "full stack developer",
    "React developer",
    "Next.js developer",
    "Node.js developer",
    "MERN stack developer Ahmedabad",
    "full stack developer India",
    "portfolio",
  ],
} as const;

/**
 * Last meaningful content update for static pages and case studies. Used as
 * `lastModified` in the sitemap instead of the build time, so crawlers only
 * see a change when the content actually changed. Bump it when you edit them.
 */
export const contentUpdatedAt = "2026-11-29";

/** Builds an absolute URL from a site-relative path. */
export function absoluteUrl(path = "/"): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
