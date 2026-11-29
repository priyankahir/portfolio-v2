import type { NavItem } from "@/types";

/** Header links. */
export const navItems: NavItem[] = [
  { label: "Skills", href: "/#skills", sectionId: "skills" },
  { label: "Journey", href: "/#journey", sectionId: "journey" },
  { label: "Work", href: "/#work", sectionId: "work" },
  { label: "AI", href: "/#ai", sectionId: "ai" },
  { label: "Writing", href: "/blog" },
  { label: "Résumé", href: "/resume" },
];

/** The nine home chapters, in order. Labels render as "[ 02 / 09 ] SKILLS". */
export const homeSections = [
  { id: "hero", number: "01", label: "Manifest" },
  { id: "skills", number: "02", label: "Skills" },
  { id: "journey", number: "03", label: "Journey" },
  { id: "work", number: "04", label: "Projects" },
  { id: "after-code", number: "05", label: "After code" },
  { id: "ai", number: "06", label: "AI-native" },
  { id: "process", number: "07", label: "Process" },
  { id: "principles", number: "08", label: "Principles" },
  { id: "contact", number: "09", label: "Contact" },
] as const;

export type HomeSectionId = (typeof homeSections)[number]["id"];
export const TOTAL_SECTIONS = String(homeSections.length).padStart(2, "0");
export const homeSectionIds = homeSections.map((section) => section.id);

export function sectionMeta(id: HomeSectionId) {
  const section = homeSections.find((entry) => entry.id === id);
  if (!section) throw new Error(`Unknown home section: ${id}`);
  return section;
}

export const footerLinks: { title: string; items: NavItem[] }[] = [
  {
    title: "Site",
    items: [
      { label: "Home", href: "/" },
      { label: "Case studies", href: "/projects" },
      { label: "Writing", href: "/blog" },
      { label: "Résumé", href: "/resume" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
