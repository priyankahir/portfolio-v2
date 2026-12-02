import { ClipboardCheck, Inbox, ScanSearch, Send, Wrench } from "lucide-react";
import type { CSSProperties } from "react";
import { ChapterLabel } from "@/components/ui/Section";

/** `tag` restates the step's own text in a few words; nothing new is claimed. */
const STEPS = [
  {
    title: "Acknowledge",
    icon: Inbox,
    tag: "User impact",
    body: "Pick up the ticket quickly and understand the user impact.",
  },
  {
    title: "Analyse",
    icon: ScanSearch,
    tag: "Console · Network · API",
    body: "Check console logs, network requests and API responses to find where it breaks (UI, API or data).",
  },
  {
    title: "Resolve",
    icon: Wrench,
    tag: "Fix or workaround",
    body: "Apply the fix or a known workaround, and test it.",
  },
  {
    title: "Escalate",
    icon: Send,
    tag: "Tracked to closure",
    body: "If it needs deeper backend work, escalate with clear details and track it until it's closed.",
  },
  {
    title: "Verify & Document",
    icon: ClipboardCheck,
    tag: "Sanity checks · Notes",
    body: "Do sanity checks after the fix or release and update the notes for the team.",
  },
];

/**
 * [ 03 / 10 ] — the production-support workflow as five connected steps.
 * Each card hangs from a hexagon on one rail: across on desktop, down on
 * phones. When it scrolls in, the rail draws and the steps follow it in
 * turn (see "SUPPORT FLOW" in globals.css).
 */
export function SupportFlow() {
  return (
    <section id="support" aria-labelledby="support-title" className="relative overflow-hidden border-t border-white/[0.06] py-14 md:py-20">
      <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0 opacity-60" />

      <div className="container-page relative">
        <div data-reveal className="mb-12 max-w-3xl md:mb-16">
          <ChapterLabel section="support" className="mb-4" />
          <h2 id="support-title" className="display text-d2 text-fg">
            How I handle
            <br />
            <em>production issues.</em>
          </h2>
          <p className="mt-6 max-w-xl border-l-2 border-coral pl-4 text-lead text-pretty text-muted">
            Building features is half the job.{" "}
            <span className="text-fg">Keeping them running smoothly in production is the other half.</span>
          </p>
        </div>

        <div data-reveal className="support-flow relative">
          <span aria-hidden="true" className="support-line" />
          <ol className="relative grid gap-5 lg:grid-cols-5 lg:gap-4">
            {STEPS.map(({ title, icon: Icon, tag, body }, index) => (
              <li
                key={title}
                style={{ "--i": index } as CSSProperties}
                className="support-step group grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 lg:flex lg:flex-col lg:items-center"
              >
                <span className="support-node relative z-10">
                  <span>
                    <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </span>
                <div className="honey-line relative h-full w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a] p-5 transition-colors group-hover:border-coral/50 lg:-mt-7 lg:pt-12">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 -bottom-3 font-mono text-[4.5rem] leading-none font-bold text-white/[0.035] select-none"
                  >
                    0{index + 1}
                  </span>
                  <p className="font-mono text-[11px] tracking-wider text-coral uppercase">Step 0{index + 1}</p>
                  <h3 className="mt-1.5 text-lg leading-snug font-semibold text-fg transition-colors group-hover:text-coral">
                    {title}
                  </h3>
                  <p className="mt-2 text-small text-muted">{body}</p>
                  <p className="mt-4 inline-flex rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-faint">
                    {tag}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
