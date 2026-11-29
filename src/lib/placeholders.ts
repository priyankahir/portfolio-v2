import type { Project } from "@/types";

/** Everything from "TODO:" to the end of the text, and any dash before it. */
const NOTE = /\s*(?:—\s*)?TODO:[\s\S]*$/;

/** Removes TODO notes from text at any depth, and drops emptied list items. */
function strip<T>(value: T): T {
  if (typeof value === "string") return value.replace(NOTE, "") as T;
  if (Array.isArray(value)) return value.map(strip).filter((item) => item !== "") as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, strip(item)])) as T;
  }
  return value;
}

/**
 * Hides unfinished content on the live site: TODO notes, results with no
 * measured number, and the draft banner. It only ever removes text, so
 * nothing is made up. In development they all stay visible, as reminders.
 */
export function hidePlaceholders(projects: Project[]): Project[] {
  if (process.env.NODE_ENV !== "production") return projects;
  return projects.map((project) => ({
    ...strip(project),
    impact: project.impact.filter((metric) => metric.value),
    draft: false,
  }));
}
