import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy. Pages are statically generated, so per-request
 * nonces aren't available; inline scripts (Next's RSC payload and the
 * boot script) are allowed with 'unsafe-inline', and everything else is
 * locked to this origin. There are no third-party scripts, fonts or images.
 * React's dev tooling needs eval, so that's allowed in development only.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Lets a verification build run in its own folder without fighting a
  // running `next dev` for files in .next (EPERM on Windows).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,

  images: {
    formats: ["image/avif", "image/webp"],
  },

  experimental: {
    // Only the icons actually rendered get pulled from lucide-react.
    optimizePackageImports: ["lucide-react", "framer-motion"],
    // Inline the (small) stylesheet into the HTML: no render-blocking request.
    inlineCss: true,
  },

  async redirects() {
    return [
      { source: "/blogs", destination: "/blog", permanent: true },
      { source: "/blogs/:slug", destination: "/blog/:slug", permanent: true },
      // About content now lives on the home page (timeline + skills).
      { source: "/about", destination: "/#journey", permanent: true },
      // Case studies renamed to the products' real names (December 2026).
      ...[
        ["ai-safety-assistant-rag", "capability-work-ehs-platform"],
        ["safeops-ehs-platform", "capability-work-ehs-platform"],
        ["franchiseflow-saas-platform", "chrgd-franchise-platform"],
        ["stockpilot-trading-platform", "kubergrow-order-pricing-platform"],
        ["mindmetric-assessment-platform", "rembrandt-assessment-platform"],
      ].map(([from, to]) => ({ source: `/projects/${from}`, destination: `/projects/${to}`, permanent: true })),
      { source: "/projects/skyline-real-estate-platform", destination: "/projects", permanent: true },
      // The old résumé address, for links already shared.
      { source: "/images/Priyank_Baldaniya_FullStack.pdf", destination: "/Priyank_Baldaniya_Resume.pdf", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
