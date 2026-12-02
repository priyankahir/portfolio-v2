import { profile } from "@/data/profile";
import { experiencePhrase } from "@/lib/experience";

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
  title: `${profile.name} | ${profile.role} & Application Support`,
  /** A getter, so the experience figure is worked out when a page renders. */
  get description() {
    return `${profile.role} with ${experiencePhrase()} of experience in React.js, Next.js, Node.js and REST APIs, plus hands-on production support, troubleshooting and release support. Immediate joiner.`;
  },
  locale: "en_IN",
  language: "en",
  themeColor: {
    light: "#f5f3ee",
    dark: "#0a0b0d",
  },
  keywords: [
    "Priyank Baldaniya",
    "full stack developer",
    "application support engineer",
    "production support",
    "React developer",
    "Next.js developer",
    "Node.js developer",
    "full stack developer Ahmedabad",
    "immediate joiner",
    "portfolio",
  ],
} as const;

/**
 * Last meaningful content update for static pages and case studies. Used as
 * `lastModified` in the sitemap instead of the build time, so crawlers only
 * see a change when the content actually changed. Bump it when you edit them.
 */
export const contentUpdatedAt = "2026-12-02";

/** Builds an absolute URL from a site-relative path. */
export function absoluteUrl(path = "/"): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
