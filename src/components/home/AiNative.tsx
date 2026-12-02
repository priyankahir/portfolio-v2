import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AiTerminal } from "@/components/home/AiTerminal";
import { FluidFrame } from "@/components/home/FluidFrame";
import { ChapterLabel } from "@/components/ui/Section";
import { NoteRows } from "@/components/blog/NoteRows";
import { getPostBySlug } from "@/data/posts";
import { toNote } from "@/lib/notes";
import type { Post } from "@/types";

const SHIPPED = [
  { title: "Grounded answers", body: "Claude API + RAG over a vector DB, so the assistant answers from the customer's own documents." },
  { title: "Honest streaming", body: "Tokens stream as they arrive; sources resolve only when the answer is complete." },
  { title: "AI Report Builder", body: "Upload a safety document, get a structured summary with actionable recommendations." },
  { title: "Adaptive forms", body: "Follow-up questions generated from the user's context and earlier answers." },
  { title: "AI → human handoff", body: "One click hands the conversation to a live agent over Socket.IO, transcript intact." },
  { title: "Feedback loops", body: "Thumbs and star ratings stored per answer, so weak spots become a list, not a feeling." },
];

const WORKFLOW = [
  "Scaffold features from a written plan, then refine by hand",
  "Refactor with the test suite as the safety net",
  "Draft tests and hunt edge cases I'd otherwise miss",
  "Read and explain unfamiliar code before touching it",
];

const POSTS = ["frontend-for-rag-chatbot", "socketio-ai-human-handoff", "server-state-vs-client-state-react"];

/** [ 07 / 10 ] — AI shipped in products, and AI in the daily workflow. */
export function AiNative() {
  const posts = POSTS.map(getPostBySlug).filter((post): post is Post => Boolean(post));

  return (
    <section id="ai" aria-labelledby="ai-title" className="relative overflow-hidden border-t border-white/[0.06] py-14 md:py-20">
      <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0" />

      <div className="container-page relative">
        <div data-reveal className="mb-16 flex flex-col justify-between gap-6 md:mb-24 md:flex-row md:items-end">
          <div>
            <ChapterLabel section="ai" className="mb-4" />
            <h2 id="ai-title" className="display text-d2 text-fg">
              AI in the product.
              <br />
              <em className="text-ai!">AI in the workflow.</em>
            </h2>
          </div>
          <p className="max-w-sm font-mono text-xs leading-relaxed text-muted md:text-right">
            Modern web products are built with AI and increasingly built around it. I do both: I ship AI
            features to real users, and I use AI tools every day to build faster without lowering the bar.
          </p>
        </div>

        {/* 01 — In the product */}
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-5">
            <FluidFrame />
          </div>
          <div className="lg:col-span-7">
            <p data-reveal className="mb-6 font-mono text-[11px] tracking-[0.2em] text-ai uppercase">
              01 — In the product · shipped in Capability.work
            </p>
            <ul data-reveal className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
              {SHIPPED.map((item, index) => (
                <li
                  key={item.title}
                 
                  style={{ "--i": index } as CSSProperties}
                  className="group bg-[#080808] p-6 transition-colors hover:bg-[#0e0e0e]"
                >
                  <span className="font-mono text-[11px] text-ai">[0{index + 1}]</span>
                  <h3 className="mt-3 text-lg font-semibold text-fg transition-colors group-hover:text-ai">{item.title}</h3>
                  <p className="mt-2 text-small text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/projects/capability-work-ehs-platform"
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] tracking-wider text-ai uppercase hover:underline"
            >
              Read the Capability.work case study <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 02 — In the workflow */}
        <div className="mt-24 grid items-center gap-14 md:mt-32 lg:grid-cols-12">
          <div data-reveal className="order-2 lg:order-1 lg:col-span-7">
            <AiTerminal />
          </div>
          <div className="order-1 space-y-6 lg:order-2 lg:col-span-5">
            <p data-reveal className="font-mono text-[11px] tracking-[0.2em] text-ai uppercase">
              02 — In the workflow · every day
            </p>
            <p data-reveal className="text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] leading-snug font-light text-fg/90">
              Claude Code and Cursor make me faster. They don&apos;t make the decisions.
            </p>
            <ul className="space-y-3">
              {WORKFLOW.map((item, index) => (
                <li key={item} data-reveal style={{ "--i": index } as CSSProperties} className="flex gap-3 text-small text-muted">
                  <span aria-hidden="true" className="font-mono text-ai">→</span>
                  {item}
                </li>
              ))}
            </ul>
            <p data-reveal className="border-l-2 border-ai/60 pl-4 text-small text-fg/85">
              The judgement stays mine: I read every diff, and the tests and types have to agree before anything
              ships.
            </p>
            <ul data-reveal className="flex flex-wrap gap-2">
              {["Claude Code", "Cursor", "Claude API", "RAG", "Prompt design"].map((tool) => (
                <li key={tool} className="rounded-full border border-ai/30 bg-ai-soft px-3 py-1 font-mono text-[11px] text-ai">
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Writing on the subject */}
        <NoteRows notes={posts.map(toNote)} compact className="mt-16 md:mt-20" />
      </div>
    </section>
  );
}
