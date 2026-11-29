"use client";

import { useEffect, useState } from "react";
import { TOAST_EVENT, type ToastDetail } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * A ~1KB replacement for a toast library. One polite live region, always in
 * the DOM so screen readers register it before the first message arrives.
 */
export function Toaster() {
  const [toast, setToast] = useState<(ToastDetail & { id: number }) | null>(null);

  useEffect(() => {
    let timer = 0;
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      setToast({ ...detail, id: Date.now() });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setToast(null), 3200);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4"
    >
      {toast && (
        <p
          key={toast.id}
          className={cn(
            "enter rounded-full border bg-elevated px-4 py-2 font-mono text-xs shadow-[var(--shadow-pop)]",
            toast.tone === "error" ? "border-danger/40 text-danger" : "border-line-strong text-fg"
          )}
        >
          {toast.tone !== "error" && (
            <span aria-hidden="true" className="mr-2 text-primary">
              ●
            </span>
          )}
          {toast.message}
        </p>
      )}
    </div>
  );
}
