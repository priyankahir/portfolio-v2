import type { FaqItem } from "@/types";

/**
 * Answers state dates, never durations — total experience is computed at
 * render time (src/lib/experience.ts) and FAQ text is static.
 */
export const faqs: FaqItem[] = [
  {
    question: "What roles are you looking for?",
    answer:
      "Full Stack Developer and Application Support roles, and I can join immediately. I'm ready to work in rotational shifts for 24x7 support. Based in Ahmedabad, open to on-site, hybrid or remote.",
  },
  {
    question: "What is your professional experience?",
    answer:
      "I joined Vivansh InfoTech as a Web Developer Intern in January 2025 and moved into a full-time Web Developer role in April 2025. I develop, maintain and support production web applications for enterprise SaaS and commerce clients.",
  },
  {
    question: "What's your core stack?",
    answer:
      "JavaScript and TypeScript with React.js and Next.js on the frontend, Node.js, Express.js and REST APIs on the backend, plus Socket.IO, MongoDB, TanStack Query, Zustand and Tailwind CSS.",
  },
  {
    question: "What production support work have you done?",
    answer:
      "I troubleshoot live issues by analysing browser console logs, network requests and API responses to find whether the fault is in the UI, API or data, then fix it or escalate it to the backend team with clear details. I also support releases through Git and GitHub Actions CI/CD and run sanity checks on key user flows after deployment.",
  },
  {
    question: "What AI work have you done?",
    answer:
      "For Capability.work: an AI Assistant on the Claude API with RAG over a vector database, an AI Report Builder, and a support ticket system with live AI-to-human handoff over Socket.IO.",
  },
  {
    question: "How do I reach you?",
    answer:
      "Email priyankahir333@gmail.com or call / WhatsApp +91 99797-00935. The contact form reaches the same inbox — I usually reply within a day.",
  },
];
