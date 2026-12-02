import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { profile } from "@/data/profile";
import { CONTACT_LIMITS as LIMITS, EMAIL_PATTERN } from "@/lib/contact-limits";

export const runtime = "nodejs";
/** Room for a slow SMTP handshake; the transport gives up well before this. */
export const maxDuration = 30;

/**
 * Fixed-window rate limit, per instance. Enough to blunt casual abuse of a
 * personal contact form; a larger deployment would move this to a shared store.
 */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    // Opportunistic cleanup so the map can't grow without bound.
    if (hits.size > 500) {
      for (const [id, value] of hits) if (now > value.resetAt) hits.delete(id);
    }
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? "unknown";
}

/**
 * The form sends JSON once its script has loaded. Before that (a slow phone,
 * or no JavaScript) the browser posts it as a normal form, so accept both.
 */
async function readPayload(request: Request): Promise<{ fields: Record<string, unknown>; isForm: boolean } | null> {
  const type = request.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) return { fields: await request.json(), isForm: false };
    if (type.includes("form")) {
      return { fields: Object.fromEntries((await request.formData()).entries()), isForm: true };
    }
  } catch {
    // Falls through to the "couldn't read" answer below.
  }
  return null;
}

/** Explains the failures that need the owner to act, in the server log only. */
function logSendFailure(error: unknown) {
  const { code, responseCode } = (error ?? {}) as { code?: string; responseCode?: number };
  if (code === "EAUTH" || responseCode === 535) {
    console.error(
      "[contact] Gmail rejected EMAIL_USER / EMAIL_PASS (535). The app password was revoked or is wrong. " +
        "Create a new one at https://myaccount.google.com/apppasswords (2-Step Verification must be on), " +
        "set it as EMAIL_PASS in .env and in Vercel → Settings → Environment Variables, then redeploy."
    );
  } else if (code === "ETIMEDOUT" || code === "ECONNECTION" || code === "ESOCKET") {
    console.error(`[contact] Couldn't reach Gmail's SMTP server (${code}).`);
  }
  console.error("[contact] send failed:", error);
}

export async function POST(request: Request) {
  const payload = await readPayload(request);
  const isForm = payload?.isForm ?? false;

  /** JSON for the script; a redirect back to the contact page for a plain form post. */
  const reply = (status: number, error?: string, extra?: Record<string, unknown>) => {
    if (isForm) {
      const target = new URL("/contact", request.url);
      target.searchParams.set(status < 300 ? "sent" : "failed", "1");
      target.hash = "contact-form";
      return NextResponse.redirect(target, 303);
    }
    return NextResponse.json(error ? { error, ...extra } : { ok: true }, { status });
  };

  if (rateLimited(clientKey(request))) {
    return reply(429, "Too many messages. Please try again in a minute.");
  }

  if (!payload) {
    return reply(400, `Couldn't read that message. Please email me instead: ${profile.email}`, { fallback: true });
  }

  const { fields } = payload;
  const name = String(fields.name ?? "").trim();
  const email = String(fields.email ?? "").trim();
  const subject = String(fields.subject ?? "").trim();
  const message = String(fields.message ?? "").trim();
  const honeypot = String(fields.company ?? "").trim();

  // A filled honeypot means a bot — accept silently so it doesn't retry.
  if (honeypot) return reply(200);

  if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    return reply(400, "Please enter a valid name.");
  }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email.max) {
    return reply(400, "Please enter a valid email address.");
  }
  if (message.length < LIMITS.message.min || message.length > LIMITS.message.max) {
    return reply(400, `Message must be between ${LIMITS.message.min} and ${LIMITS.message.max} characters.`);
  }
  if (subject.length > LIMITS.subject.max) {
    return reply(400, "Subject is too long.");
  }

  const user = process.env.EMAIL_USER?.trim();
  // Google shows app passwords in groups of four ("abcd efgh ijkl mnop").
  // Pasted with the spaces, they still work.
  const pass = process.env.EMAIL_PASS?.replace(/\s+/g, "");

  if (!user || !pass) {
    console.error("[contact] EMAIL_USER / EMAIL_PASS are not configured");
    return reply(503, "The form isn't available right now. Please email me directly.", { fallback: true });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    await transporter.sendMail({
      from: `"Portfolio contact" <${user}>`,
      to: profile.email,
      replyTo: { name, address: email },
      subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        subject && `Subject: ${subject}`,
        `Received: ${new Date().toISOString()}`,
        "",
        message,
      ]
        .filter(Boolean)
        .join("\n"),
    });

    return reply(200);
  } catch (error) {
    // Log server-side; never leak transport details to the client.
    logSendFailure(error);
    return reply(502, "Couldn't send that message. Please email me directly.", { fallback: true });
  }
}
