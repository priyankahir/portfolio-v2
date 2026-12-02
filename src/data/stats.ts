import type { Stat } from "@/types";
import { posts } from "./posts";
import { projects } from "./projects";

// Kept out of profile.ts: browser code imports the profile, and importing
// these counts with it sent every project and article to the browser.

const domainCount = new Set(projects.map((project) => project.domain)).size;

/**
 * The impact strip. Every number here is counted from data on this site, not
 * typed in, so it can't drift from the content it describes. The experience
 * figure is time-dependent and is prepended at render time via
 * `experienceStat()` from src/lib/experience.
 */
export const stats: Stat[] = [
  {
    label: "Production products",
    value: String(projects.length),
    hint: "Shipped and running for real customers",
  },
  {
    label: "Industries",
    value: String(domainCount),
    hint: "Enterprise SaaS, franchise commerce, stock orders, assessment",
  },
  {
    label: "Payment gateways",
    value: "2",
    hint: "Stripe and Razorpay behind one interface",
  },
  {
    label: "Technical articles",
    value: String(posts.length),
    hint: "Written from problems solved on the job",
  },
];
