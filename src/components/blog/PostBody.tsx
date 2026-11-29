import { headingId } from "@/lib/notes";
import type { PostBlock } from "@/types";

const CALLOUT_LABELS = { info: "Good to know", warn: "Watch out", tip: "Tip" } as const;

/** Technical terms are written in `backticks`: show them as terms instead. */
function Text({ children }: { children: string }) {
  return children.split(/(`[^`]+`)/).map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      part
    )
  );
}

/**
 * Renders an article's blocks. They're a closed set, so adding a new kind
 * without handling it here is a type error. See "FIELD NOTES" in globals.css.
 */
export function PostBody({ blocks }: { blocks: PostBlock[] }) {
  return (
    <div className="prose-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return block.level === 2 ? (
              <h2 key={index} id={headingId(block.text)}>
                {block.text}
              </h2>
            ) : (
              <h3 key={index} id={headingId(block.text)}>
                {block.text}
              </h3>
            );

          case "paragraph":
            return (
              <p key={index}>
                <Text>{block.text}</Text>
              </p>
            );

          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List key={index} className="space-y-4">
                {block.items.map((item, position) => (
                  <li key={item} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3">
                    {block.ordered ? (
                      <span aria-hidden="true" className="font-mono text-sm text-primary">
                        {position + 1}
                      </span>
                    ) : (
                      <span aria-hidden="true" className="topic-dot topic-dot-on mt-[0.7em]" />
                    )}
                    <span>
                      <Text>{item}</Text>
                    </span>
                  </li>
                ))}
              </List>
            );
          }

          case "callout":
            return (
              <aside key={index} className="border-l-2 border-primary pl-5 md:pl-7">
                <p className="font-mono text-[11px] tracking-wider text-primary uppercase">
                  {CALLOUT_LABELS[block.tone]}
                </p>
                <p className="mt-2 text-fg">
                  <Text>{block.text}</Text>
                </p>
              </aside>
            );

          case "quote":
            return (
              <blockquote key={index} className="border-l-2 border-line-strong pl-5 text-fg italic md:pl-7">
                <Text>{block.text}</Text>
                {block.cite && <cite className="mt-2 block text-sm text-faint not-italic">{block.cite}</cite>}
              </blockquote>
            );
        }
      })}
    </div>
  );
}
