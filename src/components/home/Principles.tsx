import Link from "next/link";
import type { CSSProperties } from "react";
import { ChapterLabel } from "@/components/ui/Section";

/** Each rule is the headline of something I wrote up after shipping it. */
const RULES = [
  { rule: "Server state is not UI state.", post: "server-state-vs-client-state-react" },
  { rule: "The client is never the source of truth.", post: "stripe-razorpay-nodejs-payments" },
  { rule: "Design the exit before the happy path.", post: "frontend-for-rag-chatbot" },
  { rule: "Persist first, then broadcast.", post: "socketio-ai-human-handoff" },
  { rule: "Index for the query you actually run.", post: "mongodb-schema-design-indexes" },
  { rule: "Five states, not one.", post: "states-designers-dont-mock" },
];

/** [ 09 / 10 ] — monospace rules that slide and light up on hover. */
export function Principles() {
  return (
    <section id="principles" aria-labelledby="principles-title" className="defer-render border-t border-white/[0.06] py-14 md:py-20">
      <div className="container-page">
        <div data-reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <ChapterLabel section="principles" className="mb-4" />
            <h2 id="principles-title" className="display text-d2 text-fg">
              Principles.
            </h2>
          </div>
          <p className="max-w-sm font-mono text-xs leading-relaxed text-muted md:text-right">
            Rules I build by, each one learned in production and written up. Hover a rule, click to read
            the story behind it.
          </p>
        </div>

        <ol className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {RULES.map((item, index) => (
            <li key={item.rule} data-reveal style={{ "--i": index } as CSSProperties}>
              <Link
                href={`/blog/${item.post}`}
                className="group flex items-baseline gap-6 py-5 transition-transform duration-200 hover:translate-x-3 md:gap-10 md:py-6"
              >
                <span className="w-16 shrink-0 font-mono text-xl font-semibold text-white/20 transition-colors group-hover:text-coral sm:text-2xl md:w-20 md:text-3xl">
                  {String(index + 1).padStart(3, "0")}.
                </span>
                <span className="font-mono text-xl font-semibold tracking-tight text-white/35 uppercase transition-colors group-hover:text-white sm:text-2xl md:text-3xl">
                  {item.rule}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
