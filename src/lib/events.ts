/**
 * A tiny window-level event bus. Header buttons and the shell live in
 * different client islands from the lazily-loaded features they trigger,
 * so they talk through DOM events instead of a shared React context —
 * which would force every one of them into one big client tree.
 */
export const SITE_EVENTS = {
  /** Open the ⌘K command palette. */
  palette: "pb:palette",
  /** Toggle Inspect mode. */
  inspect: "pb:inspect",
  /** Broadcast by the enhancements island: detail = boolean (inspect on/off). */
  inspectState: "pb:inspect-state",
} as const;

export function emitSiteEvent(name: (typeof SITE_EVENTS)[keyof typeof SITE_EVENTS], detail?: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

/** Triggers a download of the résumé PDF without navigating away. */
export function downloadResume(path: string, fileName: string) {
  const link = document.createElement("a");
  link.href = path;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
