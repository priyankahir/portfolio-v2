import type { FaqItem } from "@/types";

/**
 * Answers state dates, never durations — total experience is computed at
 * render time (src/lib/experience.ts) and FAQ text is static.
 */
export const faqs: FaqItem[] = [
  {
    question: "What roles are you looking for?",
    answer:
      "MERN stack and full stack roles on SaaS products — dashboards, workflows, payments or AI features. Based in Ahmedabad, open to on-site, hybrid or remote.",
  },
  {
    question: "What is your professional experience?",
    answer:
      "I joined Vivansh Infotech LLP as a Web Developer Intern in January 2025 and moved into a full-time Web Developer role in April 2025, shipping EHS, AI, franchise, stock and assessment products.",
  },
  {
    question: "What's your core stack?",
    answer:
      "MongoDB, Express.js, React.js and Node.js, with Next.js and TypeScript — plus Tailwind CSS, Shadcn UI, TanStack Query and Zustand.",
  },
  {
    question: "What backend work have you done?",
    answer:
      "REST APIs on Node.js and Express with JWT auth and role-based access, Mongoose schema design, Stripe and Razorpay payments, Socket.IO real-time features, and Node services on AWS EC2 with PM2.",
  },
  {
    question: "What AI work have you done?",
    answer:
      "A Claude API assistant grounded with RAG over a vector database, an AI Report Builder, and a live AI-to-human support handoff over Socket.IO.",
  },
  {
    question: "How do I reach you?",
    answer:
      "Email priyankahir333@gmail.com or WhatsApp +91 99797 00935. The contact form reaches the same inbox — I usually reply within a day.",
  },
];
