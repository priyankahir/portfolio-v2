import type { Post, PostBlock } from "@/types";

const WORDS_PER_MINUTE = 200;

export function countWords(body: PostBlock[]): number {
  return body.reduce((total, block) => {
    const text = block.type === "list" ? block.items.join(" ") : block.text;
    return total + text.split(/\s+/).filter(Boolean).length;
  }, 0);
}

/** Worked out from the article itself, so it can't drift from the text. */
export function readingMinutes(body: PostBlock[]): number {
  return Math.max(1, Math.round(countWords(body) / WORDS_PER_MINUTE));
}

/** Turns a heading's text into a stable anchor id, shared with the contents list. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export interface NoteHeading {
  id: string;
  text: string;
}

/** An article's main sections. */
export function noteHeadings(body: PostBlock[]): NoteHeading[] {
  return body.flatMap((block) =>
    block.type === "heading" && block.level === 2 ? [{ id: headingId(block.text), text: block.text }] : []
  );
}

/** What a list needs to show an article, without its full text. */
export type NoteSummary = Pick<
  Post,
  "slug" | "title" | "excerpt" | "publishedAt" | "category" | "readingMinutes"
> & { sections: number };

export function toNote(post: Post): NoteSummary {
  const { slug, title, excerpt, publishedAt, category } = post;
  return {
    slug,
    title,
    excerpt,
    publishedAt,
    category,
    readingMinutes: post.readingMinutes,
    sections: noteHeadings(post.body).length,
  };
}
