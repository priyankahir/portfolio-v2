/**
 * Single entry point for every piece of site content.
 * Components import from `@/data` — never from a data file directly — so the
 * shape of the content layer can change without touching the UI.
 */

export { profile } from "./profile";
export { stats } from "./stats";
export { skillGroups, skillLevels, allSkills } from "./skills";
export { experiences, currentPosition, education, timeline } from "./experience";
export { projects, featuredProjects, getProjectBySlug } from "./projects";
export { faqs } from "./approach";
export { navItems, homeSectionIds, footerLinks } from "./navigation";
export {
  posts,
  featuredPosts,
  sortedPosts,
  getPostBySlug,
  postCategories,
} from "./posts";
