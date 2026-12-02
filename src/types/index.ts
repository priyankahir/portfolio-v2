/**
 * Central type definitions for every piece of static content on the site.
 * All content lives in `src/data` and is typed against these contracts, so a
 * typo in the data files fails the build rather than the page.
 */

export type IconName = string;

export interface SocialLink {
  /** Display label, e.g. "GitHub" */
  label: string;
  /** Fully-qualified URL */
  url: string;
  /** Key used to resolve the icon in `src/components/ui/SocialIcon.tsx` */
  icon: "github" | "linkedin" | "mail" | "phone" | "whatsapp" | "twitter";
  /** Shown in the contact grid; omitted links are nav/footer only */
  handle?: string;
}

export interface Profile {
  name: string;
  /** Short role used in headings and JSON-LD */
  role: string;
  /** Longer role used for SEO titles */
  headline: string;
  /**
   * ISO date (YYYY-MM-DD) the professional career started. The single source
   * for every experience figure on the site — durations are always computed
   * from it at render time (see `src/lib/experience.ts`), never stored.
   */
  careerStart: string;
  tagline: string;
  /** 2–3 paragraphs for the About text. `{experience}` is filled in at render time. */
  summary: string[];
  location: string;
  /** Short form for badges, e.g. "AHMEDABAD, IN" */
  locationShort: string;
  email: string;
  phone: string;
  /** Digits only, for `tel:` and `wa.me` links */
  phoneRaw: string;
  avatar: string;
  resumePath: string;
  resumeFileName: string;
  availability: {
    open: boolean;
    /** Short badge text, e.g. "Immediate joiner". */
    label: string;
    /** The full sentence for contact areas. */
    statement: string;
  };
  socials: SocialLink[];
}

export interface Stat {
  label: string;
  value: string;
  /** Optional suffix rendered in the accent colour, e.g. "+" */
  suffix?: string;
  hint: string;
}

export interface Skill {
  name: string;
  /** Symbol id in public/icons/tech.svg (a Simple Icons slug), when the tool has a logo. */
  logo?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  /** The category's icon, resolved in src/components/home/Skills.tsx. */
  icon: "code" | "server" | "support" | "deploy" | "performance" | "team";
  description: string;
  skills: Skill[];
}

/** One stage of employment at a company, e.g. an internship or a full-time role. */
export interface ExperiencePosition {
  title: string;
  type: "Full-time" | "Internship";
  /** ISO `YYYY-MM` */
  start: string;
  /** ISO `YYYY-MM`, or null when current */
  end: string | null;
  /** One line on what this stage covered */
  summary: string;
  /** What this stage involved, as résumé bullets. */
  highlights: string[];
  /** A few tools from this stage, shown as tags on the home page. */
  tags: string[];
}

/** One company, with every stage worked there. Each stage has its own bullets. */
export interface Experience {
  id: string;
  company: string;
  companyUrl?: string;
  location: string;
  /** Most recent first */
  positions: ExperiencePosition[];
  stack: string[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

/**
 * A measured outcome. `value` stays undefined until there is a real number —
 * until then it shows as `[METRIC: TODO]` in development only. Never estimate.
 */
export interface ImpactMetric {
  label: string;
  value?: string;
}

export type DecisionTag =
  | "Caching"
  | "State"
  | "UI states"
  | "API"
  | "Data"
  | "Real-time"
  | "Payments"
  | "Access"
  | "Rendering"
  | "Performance"
  | "AI";

export interface Decision {
  tag: DecisionTag;
  title: string;
  body: string;
  /** Article on this site that goes deeper, if one exists. */
  postSlug?: string;
}

export interface ArchNode {
  id: string;
  label: string;
  /** Second line in the diagram, e.g. the technology. */
  detail?: string;
  tone?: "default" | "accent" | "ai";
}

export interface ArchLane {
  label: string;
  nodes: ArchNode[];
}

/** Left-to-right architecture diagram, rendered as server-side SVG. */
export interface Architecture {
  lanes: ArchLane[];
  /** [fromId, toId, optional edge label] */
  edges: [string, string, string?][];
  /** One sentence describing the flow — doubles as the SVG <desc>. */
  caption: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  /** Domain badge, e.g. "EHS SaaS" */
  domain: string;
  /** Small label on the card, e.g. "AI + Support System". */
  highlight?: string;
  year: string;
  status: "Live" | "In Production" | "Internal" | "Archived";
  featured: boolean;
  /** One-liner used on cards and meta descriptions */
  summary: string;
  /** Shown on the card as a short list in place of the summary, when given. */
  points?: string[];
  /** Case study: Problem → My role → Constraints → Architecture → Decisions → Outcome → Stack */
  problem: string;
  role: string;
  /** What I personally built — the "My role" list. */
  approach: string[];
  constraints: string[];
  architecture: Architecture;
  decisions: Decision[];
  outcome: string;
  /** Qualitative facts shown on the card ("Stripe + Razorpay"). */
  metrics: ProjectMetric[];
  /** Measured results. Unfilled ones show in development only. */
  impact: ImpactMetric[];
  stack: string[];
  /** True while the case study still has owner-supplied TODO sections. */
  draft?: boolean;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  board: string;
  start: string;
  end: string;
  score: string;
  location: string;
}

export interface Principle {
  id: string;
  title: string;
  body: string;
  icon: IconName;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type PostBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "callout"; tone: "info" | "warn" | "tip"; text: string }
  | { type: "quote"; text: string; cite?: string };

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date string */
  publishedAt: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  /** Worked out from the body in data/posts.ts. */
  readingMinutes: number;
  featured: boolean;
  body: PostBlock[];
}

export interface NavItem {
  label: string;
  href: string;
  /** Section id used by the scroll-spy on the home page */
  sectionId?: string;
  /** The page this link also covers, such as /projects for "Work". */
  page?: string;
}
