import { posts } from "@/data/posts";
import { projects } from "@/data/projects";

export interface SearchEntry {
  id: string;
  label: string;
  hint: string;
  group: "Case studies" | "Writing";
  keywords: string;
  href: string;
}

/**
 * Just what the search palette needs. Build it on the server and pass it in:
 * importing the project and post data into the palette itself sent every
 * full article to the browser.
 */
export function getSearchIndex(): SearchEntry[] {
  return [
    ...projects.map<SearchEntry>((project) => ({
      id: `project-${project.slug}`,
      label: project.title,
      hint: project.domain,
      group: "Case studies",
      keywords: `${project.subtitle} ${project.stack.join(" ")}`,
      href: `/projects/${project.slug}`,
    })),
    ...posts.map<SearchEntry>((post) => ({
      id: `post-${post.slug}`,
      label: post.title,
      hint: post.category,
      group: "Writing",
      keywords: post.tags.join(" "),
      href: `/blog/${post.slug}`,
    })),
  ];
}
