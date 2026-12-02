import type { Education, Experience } from "@/types";
import { profile } from "./profile";

/**
 * One entry per company. The internship and the full-time role at Vivansh are
 * stages of the same entry, so the company appears once and total experience
 * is never the sum of separately counted stages.
 */
export const experiences: Experience[] = [
  {
    id: "vivansh-infotech",
    company: "Vivansh InfoTech",
    location: "Ahmedabad, India",
    positions: [
      {
        title: "Web Developer",
        type: "Full-time",
        start: "2025-04",
        end: null,
        summary:
          "Develop, maintain and support production web applications for enterprise SaaS and commerce clients.",
        highlights: [
          "Develop, maintain and support customer-facing production web applications with React.js, Next.js, TypeScript and JavaScript for multiple enterprise SaaS and commerce clients.",
          "Troubleshoot production issues by analysing browser console logs, network requests and API responses, finding whether the fault is in the UI, API or data, and coordinating fixes with backend teams.",
          "Integrate frontend with backend services through REST APIs and Socket.IO, handling validation, error states and real-time data flow between client and server.",
          "Built a support ticket system and live AI-to-human handoff (Socket.IO) for Capability.work, where unresolved queries escalate from an AI Assistant (Claude API, RAG) to human agents with availability tracking.",
          "Support releases through Git and GitHub Actions CI/CD, take part in code reviews, and verify key user flows after deployment to catch regressions early.",
          "Improved stability and performance with lazy loading, code splitting and rendering optimization, raising Lighthouse scores; built reusable components that sped up team delivery.",
          "Work in Agile sprints with QA, backend, design and product teams, contributing to sprint planning and estimation.",
        ],
        tags: ["React.js", "Next.js", "TypeScript", "Node.js", "Socket.IO", "GitHub Actions"],
      },
      {
        title: "Web Developer Intern",
        type: "Internship",
        // Same date as profile.careerStart — the internship is where it began.
        start: profile.careerStart.slice(0, 7),
        end: "2025-03",
        summary:
          "Responsive React.js and Tailwind CSS interfaces from Figma, with REST API integration and Yup validation.",
        highlights: [
          "Built responsive interfaces with React.js and Tailwind CSS from Figma designs, and integrated REST APIs with Yup validation, reducing invalid data submissions.",
          "Worked in Git-based workflows (branches, pull requests, reviews) across Agile development cycles.",
        ],
        tags: ["React.js", "Tailwind CSS", "Figma", "REST APIs", "Yup"],
      },
    ],
    stack: [
      "React.js",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "REST APIs",
      "Socket.IO",
      "TanStack Query",
      "Zustand",
      "GitHub Actions",
    ],
  },
];

/** The current company and title, for summaries that only need one line. */
export const currentPosition = {
  company: experiences[0].company,
  title: experiences[0].positions[0].title,
};

export const education: Education[] = [
  {
    id: "be-computer",
    degree: "B.E. Computer Engineering",
    institution: "Government Engineering College, Rajkot",
    board: "Gujarat Technological University",
    start: "2021-06",
    end: "2025-05",
    score: "CPI 7.91 / 10.0",
    location: "Rajkot, Gujarat",
  },
  {
    id: "hsc",
    degree: "Class XII (HSC) — Science",
    institution: "Alpha Vidhya Sankul",
    board: "Gujarat Secondary & Higher Secondary Education Board",
    start: "2020-06",
    end: "2021-05",
    score: "88.30%",
    location: "Junagadh, Gujarat",
  },
];
