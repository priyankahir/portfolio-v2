import type { SkillGroup } from "@/types";

/**
 * Six categories, matching the résumé. `logo` is a symbol id in
 * public/icons/tech.svg (Simple Icons, CC0); skills without a brand mark
 * (concepts, practices) simply have none.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "Languages & Frontend",
    icon: "code",
    description: "Typed, responsive React and Next.js interfaces, with server and client state kept apart.",
    skills: [
      { name: "JavaScript (ES6+)", logo: "javascript" },
      { name: "TypeScript", logo: "typescript" },
      { name: "HTML5", logo: "html5" },
      { name: "CSS3", logo: "css" },
      { name: "React.js", logo: "react" },
      { name: "Next.js (SSR, SSG)", logo: "nextdotjs" },
      { name: "Zustand" },
      { name: "Context API" },
      { name: "TanStack Query", logo: "reactquery" },
      { name: "React Hook Form", logo: "reacthookform" },
      { name: "Tailwind CSS", logo: "tailwindcss" },
      { name: "Shadcn UI", logo: "shadcnui" },
      { name: "Responsive Design" },
    ],
  },
  {
    id: "backend",
    title: "Backend, APIs & Messaging",
    icon: "server",
    description: "REST APIs and real-time messaging that connect the interface to the data.",
    skills: [
      { name: "Node.js", logo: "nodedotjs" },
      { name: "Express.js", logo: "express" },
      { name: "REST APIs" },
      { name: "MongoDB", logo: "mongodb" },
      { name: "Socket.IO", logo: "socketdotio" },
      { name: "Axios", logo: "axios" },
      { name: "JSON", logo: "json" },
      { name: "Yup" },
      { name: "Stripe / Razorpay Integration", logo: "stripe" },
    ],
  },
  {
    id: "support",
    title: "Application & Production Support",
    icon: "support",
    description: "Keeping live applications healthy: find the root cause, fix or escalate, then verify.",
    skills: [
      { name: "Incident Troubleshooting" },
      { name: "Root Cause Analysis" },
      { name: "Log Analysis (console, network/API)" },
      { name: "Production Bug Fixing" },
      { name: "Ticket Handling & Escalation" },
      { name: "Post-Release Sanity Checks" },
      { name: "Support Documentation" },
    ],
  },
  {
    id: "deployment",
    title: "Deployment & Tools",
    icon: "deploy",
    description: "Git-based releases through CI/CD, reviewed and checked in the browser.",
    skills: [
      { name: "Git", logo: "git" },
      { name: "GitHub", logo: "github" },
      { name: "GitHub Actions (CI/CD)", logo: "githubactions" },
      { name: "Release Support" },
      { name: "Code Reviews" },
      { name: "Chrome DevTools", logo: "googlechrome" },
      { name: "Lighthouse", logo: "lighthouse" },
      { name: "Vite", logo: "vite" },
      { name: "Figma", logo: "figma" },
    ],
  },
  {
    id: "performance-ai",
    title: "Performance & AI",
    icon: "performance",
    description: "Faster pages, and AI features grounded in the customer's own data.",
    skills: [
      { name: "Code Splitting" },
      { name: "Lazy Loading" },
      { name: "Rendering & Image Optimization" },
      { name: "SEO" },
      { name: "Claude API", logo: "claude" },
      { name: "RAG" },
      { name: "Vector Databases" },
    ],
  },
  {
    id: "process",
    title: "Process & Soft Skills",
    icon: "team",
    description: "Sprints, estimates and clear handovers across QA, backend and product.",
    skills: [
      { name: "Agile/Scrum" },
      { name: "Sprint Planning & Estimation" },
      { name: "Cross-team Coordination (QA, Backend, Product)" },
      { name: "Clear Communication" },
      { name: "Shift Handover Readiness" },
    ],
  },
];

/** Flat, deduplicated list — used for JSON-LD `knowsAbout`. */
export const allSkills: string[] = Array.from(
  new Set(skillGroups.flatMap((group) => group.skills.map((skill) => skill.name)))
);
