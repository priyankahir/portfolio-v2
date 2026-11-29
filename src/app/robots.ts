import type { MetadataRoute } from "next";
import { absoluteUrl, siteUrl } from "@/lib/site";

/**
 * AI assistants and search crawlers we explicitly welcome. They are already
 * covered by the `*` rule; naming them makes the intent unambiguous for
 * crawlers that look for their own user-agent group first.
 */
const namedCrawlers = [
  // ChatGPT
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Claude
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Gemini, Copilot, Apple, Meta, Amazon and others
  "Googlebot",
  "Google-Extended",
  "GoogleOther",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Amazonbot",
  "DuckAssistBot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
];

const disallow = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: namedCrawlers, allow: "/", disallow },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    // Documented in the Next.js robots API; only Yandex reads it, others ignore it.
    host: siteUrl,
  };
}
