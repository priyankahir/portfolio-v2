import type { SkillGroup, SkillLevel } from "@/types";

/**
 * Levels describe how often a skill is used, not a self-rated score.
 * Keep them honest: "daily" means it's in the code I touch every week.
 */
export const skillLevels: Record<SkillLevel, { label: string; description: string }> = {
  daily: {
    label: "Daily driver",
    description: "Used every week in production code.",
  },
  comfortable: {
    label: "Comfortable",
    description: "Shipped to production; reach for it without a tutorial.",
  },
  working: {
    label: "Working knowledge",
    description: "Used on real work; still building depth.",
  },
};

/** Ordered the way a MERN engineer's week is: client, server, data, then the rest. */
export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "React & Next.js",
    description:
      "Server Components first, client components only where interaction needs them, and TypeScript everywhere.",
    skills: [
      { name: "React.js", level: "daily" },
      { name: "Next.js App Router", level: "daily" },
      { name: "TypeScript", level: "daily" },
      { name: "JavaScript (ES6+)", level: "daily" },
      { name: "Server Components", level: "comfortable" },
      { name: "SSR / SSG / ISR", level: "comfortable" },
      { name: "HTML5 & CSS3", level: "daily" },
    ],
  },
  {
    id: "backend",
    title: "Node.js & Express",
    description:
      "REST APIs with authentication and authorisation enforced at the boundary, not bolted on later.",
    skills: [
      { name: "Node.js", level: "daily" },
      { name: "Express.js", level: "daily" },
      { name: "REST API design", level: "comfortable" },
      { name: "Middleware", level: "comfortable" },
      { name: "JWT authentication", level: "comfortable" },
      { name: "Role-based access control", level: "working" },
    ],
  },
  {
    id: "database",
    title: "MongoDB",
    description:
      "Schemas modelled on how the data is read, with indexes for the queries the app actually runs.",
    skills: [
      { name: "MongoDB", level: "daily" },
      { name: "Mongoose", level: "comfortable" },
      { name: "Schema design & indexing", level: "comfortable" },
    ],
  },
  {
    id: "state",
    title: "State, data & forms",
    description:
      "Server state in TanStack Query, UI state in Zustand, and forms validated before they submit.",
    skills: [
      { name: "TanStack Query", level: "daily" },
      { name: "Zustand", level: "daily" },
      { name: "Context API", level: "daily" },
      { name: "React Hook Form", level: "comfortable" },
      { name: "Yup", level: "comfortable" },
      { name: "Zod", level: "working" },
      { name: "Axios", level: "daily" },
    ],
  },
  {
    id: "realtime-ai",
    title: "Real-time, payments & AI",
    description:
      "The integrations that make a SaaS product feel finished: live support, money movement and grounded AI.",
    skills: [
      { name: "Socket.IO", level: "comfortable" },
      { name: "Stripe", level: "comfortable" },
      { name: "Razorpay", level: "comfortable" },
      { name: "Claude API", level: "working" },
      { name: "RAG interfaces", level: "working" },
      { name: "Streaming LLM UI", level: "working" },
      { name: "AI-to-human handoff", level: "comfortable" },
      { name: "Claude Code & Cursor", level: "daily" },
    ],
  },
  {
    id: "ui",
    title: "UI engineering",
    description:
      "True to Figma, responsive from 320px up, and accessible by construction rather than by audit.",
    skills: [
      { name: "Tailwind CSS", level: "daily" },
      { name: "Responsive design", level: "daily" },
      { name: "Shadcn UI / Radix", level: "comfortable" },
      { name: "Framer Motion", level: "comfortable" },
      { name: "Figma to code", level: "comfortable" },
      { name: "Design systems", level: "working" },
      { name: "Accessibility (WCAG 2.2 AA)", level: "working" },
    ],
  },
  {
    id: "performance",
    title: "Performance & SEO",
    description:
      "Less JavaScript shipped, fewer wasted renders, and metadata that's correct on every route.",
    skills: [
      { name: "Core Web Vitals", level: "comfortable" },
      { name: "Code splitting & lazy loading", level: "comfortable" },
      { name: "Image optimisation", level: "comfortable" },
      { name: "Technical SEO", level: "comfortable" },
      { name: "Lighthouse", level: "comfortable" },
    ],
  },
  {
    id: "devops",
    title: "Deployment & workflow",
    description:
      "Git-based team workflows, checks in CI, and Node services kept alive on AWS EC2 with PM2.",
    skills: [
      { name: "Git & GitHub", level: "daily" },
      { name: "Vite", level: "comfortable" },
      { name: "Agile / Scrum", level: "comfortable" },
      { name: "GitHub Actions", level: "working" },
      { name: "AWS EC2", level: "working" },
      { name: "PM2", level: "working" },
    ],
  },
];

/** Flat, deduplicated list — used for JSON-LD `knowsAbout`. */
export const allSkills: string[] = Array.from(
  new Set(skillGroups.flatMap((group) => group.skills.map((skill) => skill.name)))
);
