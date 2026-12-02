import type { NavItem } from "@/types";

/** Header links. */
export const navItems: NavItem[] = [
  { label: "Skills", href: "/#skills", sectionId: "skills" },
  { label: "Support", href: "/#support", sectionId: "support" },
  { label: "Journey", href: "/#journey", sectionId: "journey" },
  { label: "Work", href: "/#work", sectionId: "work", page: "/projects" },
  { label: "Writing", href: "/blog" },
  { label: "Résumé", href: "/resume" },
];

/** The ten home chapters, in order. Labels render as "[ 02 / 10 ] SKILLS". */
export const homeSections = [
  { id: "hero", number: "01", label: "Manifest" },
  { id: "skills", number: "02", label: "Skills" },
  { id: "support", number: "03", label: "Support" },
  { id: "journey", number: "04", label: "Journey" },
  { id: "work", number: "05", label: "Projects" },
  { id: "after-code", number: "06", label: "After code" },
  { id: "ai", number: "07", label: "AI-native" },
  { id: "process", number: "08", label: "Process" },
  { id: "principles", number: "09", label: "Principles" },
  { id: "contact", number: "10", label: "Contact" },
] as const;

export type HomeSectionId = (typeof homeSections)[number]["id"];
export const TOTAL_SECTIONS = String(homeSections.length).padStart(2, "0");
export const homeSectionIds = homeSections.map((section) => section.id);

export function sectionMeta(id: HomeSectionId) {
  const section = homeSections.find((entry) => entry.id === id);
  if (!section) throw new Error(`Unknown home section: ${id}`);
  return section;
}
