/**
 * Reading-progress bar for article pages. Pure CSS: a scroll-driven
 * animation scales the bar with the document scroll, so it ships no
 * JavaScript and never touches the main thread. Browsers without
 * `animation-timeline` simply don't show it.
 */
export function ScrollProgress() {
  return (
    <div
      aria-hidden="true"
      className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary"
    />
  );
}
