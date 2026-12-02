import type { CSSProperties } from "react";
import { ChapterLabel } from "@/components/ui/Section";

const PHASES = [
  { title: "Model the data", desc: "Access patterns first, then Mongoose schemas and indexes for the queries the screens actually run." },
  { title: "Guard the API", desc: "Express middleware for auth, permissions and tenant scope, so no route can forget them." },
  { title: "Build the screens", desc: "Server Components by default, with loading, empty, error and 320px states before it's done." },
  { title: "Ship & verify", desc: "Releases through Git and GitHub Actions CI/CD, then sanity checks on the key user flows after deploy." },
];

/** [ 08 / 10 ] — four phases, each stamped with a honeycomb cell. */
export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="relative overflow-hidden border-t border-white/[0.06] py-14 md:py-20">
      <div aria-hidden="true" className="bg-hex mask-fade-y pointer-events-none absolute inset-0" />

      <div className="container-page relative">
        <div data-reveal className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <ChapterLabel section="process" className="mb-4" />
            <h2 id="process-title" className="display text-d2 text-fg">
              How I work.
            </h2>
          </div>
          <p className="max-w-xs text-small text-muted md:text-right">
            Decide the data and the boundaries first. The interface gets easier when they&apos;re right.
          </p>
        </div>

        <ol className="hive-steps grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PHASES.map((phase, index) => (
            <li
              key={phase.title}
              data-reveal
              style={{ "--i": index, "--step": index } as CSSProperties}
              className="honey-line group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a] p-6 transition-colors hover:border-coral/50 md:p-7"
            >
              <span className="hex-badge mb-6" aria-hidden="true">
                <span>
                  <span className="hex-honey" />
                  <span className="hex-number">0{index + 1}</span>
                </span>
              </span>
              <h3 className="text-lg font-semibold text-fg transition-colors group-hover:text-coral">{phase.title}</h3>
              <p className="mt-2 text-small text-muted">{phase.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
