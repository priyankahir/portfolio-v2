import {
  currentPosition,
  education,
  experiences,
  faqs,
  profile,
  projects,
  skillGroups,
  skillLevels,
  sortedPosts,
} from "@/data";
import { getExperience } from "@/lib/experience";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { formatDateRange, formatMonth } from "@/lib/utils";
import type { PostBlock } from "@/types";

/**
 * Builders for /llms.txt and /llms-full.txt (https://llmstxt.org).
 * Everything is derived from `src/data`, so the files stay in sync with the
 * site without a second copy of the content.
 */

const link = (title: string, path: string, description?: string) =>
  `- [${title}](${absoluteUrl(path)})${description ? `: ${description}` : ""}`;

const coreSkills = Array.from(
  new Set(
    skillGroups.flatMap((group) =>
      group.skills.filter((skill) => skill.level === "daily").map((skill) => skill.name)
    )
  )
);

const contactLine = `Email ${profile.email} · ${absoluteUrl("/contact")}`;

function keyFacts(): string[] {
  const experience = getExperience();
  return [
    `- Name: ${profile.name}`,
    `- Role: ${profile.headline}`,
    `- Location: ${profile.location}`,
    `- Experience: ${experience.label} (professional since ${experience.since})`,
    `- Current position: ${currentPosition.title} at ${currentPosition.company}`,
    `- Core skills: ${coreSkills.join(", ")}`,
    `- Availability: ${profile.availability.open ? profile.availability.label : "Not currently looking"}`,
    `- Contact: ${contactLine}`,
  ];
}

const sitePages = () => [
  link("Home", "/", `Overview of ${profile.name}'s work, experience timeline, skills and writing`),
  link("Case studies", "/projects", "Problem, role, constraints, key decisions and outcome for six products"),
  link("Resume", "/resume", "Experience, education and skills on one page"),
  link("Resume (PDF)", profile.resumePath, "Downloadable resume"),
  link("Contact", "/contact", "Email, WhatsApp and contact form"),
];

/** Short, link-first summary for AI assistants. */
export function buildLlmsTxt(): string {
  return [
    `# ${profile.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    profile.tagline,
    "",
    "## Key facts",
    "",
    ...keyFacts(),
    "",
    "## Pages",
    "",
    ...sitePages(),
    "",
    "## Projects",
    "",
    link("All projects", "/projects", "Index of case studies"),
    ...projects.map((project) =>
      link(`${project.title} (${project.domain}, ${project.year})`, `/projects/${project.slug}`, project.summary)
    ),
    "",
    "## Blog",
    "",
    link("All articles", "/blog", "Engineering notes on React, Next.js and the MERN stack"),
    ...sortedPosts.map((post) => link(post.title, `/blog/${post.slug}`, post.excerpt)),
    "",
    "## Optional",
    "",
    link("Full profile for LLMs", "/llms-full.txt", "Complete experience, case studies, skills, FAQs and every article as markdown"),
    link("RSS feed", "/rss.xml", "Blog feed"),
    "",
  ].join("\n");
}

/** An article's blocks as markdown. Its headings sit below the article's own. */
function toMarkdown(body: PostBlock[]): string[] {
  return body.flatMap((block) => {
    switch (block.type) {
      case "heading":
        return [`${"#".repeat(block.level + 2)} ${block.text}`, ""];
      case "list":
        return [...block.items.map((item, i) => `${block.ordered ? `${i + 1}.` : "-"} ${item}`), ""];
      case "callout":
      case "quote":
        return [`> ${block.text}`, ""];
      case "paragraph":
        return [block.text, ""];
    }
  });
}

/** The whole profile and every article as markdown, for assistants that want full context. */
export function buildLlmsFullTxt(): string {
  const sections: string[] = [
    `# ${profile.name} — ${profile.role}`,
    "",
    `> ${siteConfig.description}`,
    "",
    `Website: ${absoluteUrl("/")}`,
    "",
    "## Key facts",
    "",
    ...keyFacts(),
    "",
    "## Summary",
    "",
    ...profile.summary.flatMap((paragraph) => [paragraph, ""]),
    "## Experience",
    "",
  ];

  for (const experience of experiences) {
    sections.push(
      `### ${experience.company} — ${experience.location}`,
      "",
      ...experience.positions.map(
        (position) =>
          `- ${position.title} (${position.type}), ${formatDateRange(position.start, position.end)}: ${position.summary}`
      ),
      "",
      "Responsibilities:",
      "",
      ...experience.highlights.map((highlight) => `- ${highlight}`),
      "",
      `Stack: ${experience.stack.join(", ")}`,
      ""
    );
  }

  sections.push("## Projects", "");
  for (const project of projects) {
    sections.push(
      `### ${project.title} — ${project.subtitle}`,
      "",
      `${project.domain} · ${project.year} · ${project.status} · ${project.role}`,
      `Case study: ${absoluteUrl(`/projects/${project.slug}`)}`,
      "",
      project.summary,
      "",
      "**Problem.** " + project.problem,
      "",
      "**Approach.**",
      "",
      ...project.approach.map((step) => `- ${step}`),
      "",
      "**Outcome.** " + project.outcome,
      "",
      ...(project.metrics.length
        ? [project.metrics.map((metric) => `${metric.label}: ${metric.value}`).join(" · "), ""]
        : []),
      `Stack: ${project.stack.join(", ")}`,
      ""
    );
  }

  sections.push("## Skills", "");
  for (const group of skillGroups) {
    sections.push(
      `### ${group.title}`,
      "",
      group.description,
      "",
      `${group.skills.map((skill) => `${skill.name} (${skillLevels[skill.level].label.toLowerCase()})`).join(", ")}`,
      ""
    );
  }

  sections.push("## Education", "");
  for (const entry of education) {
    sections.push(
      `- ${entry.degree}, ${entry.institution} (${entry.board}), ${formatMonth(entry.start)} – ${formatMonth(entry.end)}, ${entry.score}, ${entry.location}`
    );
  }
  sections.push("");

  sections.push("## FAQs", "");
  for (const faq of faqs) {
    sections.push(`### ${faq.question}`, "", faq.answer, "");
  }

  sections.push("## Blog", "");
  for (const post of sortedPosts) {
    sections.push(
      `### [${post.title}](${absoluteUrl(`/blog/${post.slug}`)})`,
      "",
      `${post.publishedAt.slice(0, 10)} · ${post.category} · ${post.readingMinutes} min read`,
      "",
      post.excerpt,
      "",
      ...toMarkdown(post.body)
    );
  }

  sections.push("## Links", "", ...sitePages(), link("Blog", "/blog"), link("Projects", "/projects"), "");

  return sections.join("\n");
}

/** Plain-text response with caching suited to content that changes per deploy. */
export function textResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
