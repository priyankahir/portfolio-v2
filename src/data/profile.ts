import type { Profile } from "@/types";

export const profile: Profile = {
  name: "Priyank Baldaniya",
  role: "Full Stack Developer",
  headline: "Full Stack Developer & Application Support — React.js, Next.js, Node.js and REST APIs",
  // Single source for every experience figure on the site. Never store a
  // computed duration anywhere — use `getExperience()` from src/lib/experience.
  careerStart: "2025-01-01",
  tagline:
    "I build, ship and support production web applications, from clean React interfaces to stable APIs and fast issue resolution.",
  // `{experience}` is filled in at render time by `withExperience()` in
  // src/lib/experience, so the figure is always current.
  summary: [
    "I'm a Full Stack Developer with {experience} of experience building, maintaining and supporting customer-facing production web applications using JavaScript, TypeScript, React.js, Next.js and Node.js. I enjoy connecting frontend and backend systems through REST APIs and real-time Socket.IO, and I'm comfortable troubleshooting live production issues by analysing console logs, network requests and API responses to find the root cause quickly.",
    "I built a support ticket system and an AI-to-human escalation workflow for an enterprise SaaS platform, along with AI features like a RAG-based AI Assistant and an AI Report Builder, and commerce flows like Stripe/Razorpay checkout and stock order and pricing management. I support releases through Git and GitHub Actions CI/CD in Agile/Scrum teams, I'm ready to work in rotational shifts for 24x7 support, and I'm available to join immediately.",
  ],
  location: "Ahmedabad, Gujarat, India",
  locationShort: "AHMEDABAD, IN",
  email: "priyankahir333@gmail.com",
  phone: "+91 99797-00935",
  phoneRaw: "919979700935",
  avatar: "/images/profile.png",
  resumePath: "/Priyank_Baldaniya_Resume.pdf",
  resumeFileName: "Priyank_Baldaniya_Resume.pdf",
  availability: {
    open: true,
    label: "Immediate joiner",
    statement: "Available to join immediately. Open to Full Stack Developer and Application Support roles.",
  },
  socials: [
    {
      label: "GitHub",
      url: "https://github.com/priyankahir",
      icon: "github",
      handle: "@priyankahir",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/priyank-baldaniya-6073002b6",
      icon: "linkedin",
      handle: "priyank-baldaniya",
    },
    {
      label: "Email",
      url: "mailto:priyankahir333@gmail.com",
      icon: "mail",
      handle: "priyankahir333@gmail.com",
    },
    {
      label: "WhatsApp",
      url: "https://wa.me/919979700935",
      icon: "whatsapp",
      handle: "+91 99797-00935",
    },
  ],
};
