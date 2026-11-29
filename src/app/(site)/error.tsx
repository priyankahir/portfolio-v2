"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the digest in dev tools without spamming production consoles.
    if (process.env.NODE_ENV !== "production") console.error("[site] unhandled error:", error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center px-5 py-32">
      <div className="w-full max-w-lg text-center">
        <p className="label text-primary">
          Unexpected error
        </p>
        <h1 className="display mt-5 text-d3 text-fg">
          Something broke on this page
        </h1>
        <p className="mt-4 text-muted">
          That&apos;s on me, not you. Retrying usually clears it.
        </p>

        {error.digest && (
          <p className="mt-5 font-mono text-[11px] text-faint">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-full border border-primary-fill bg-primary-fill px-5 text-small font-medium text-on-primary hover:brightness-[1.06] light:border-fg/20"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-small font-medium text-fg transition-colors hover:bg-surface"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
