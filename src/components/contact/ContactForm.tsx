"use client";

import { Loader2, Mail, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { profile } from "@/data/profile";
import { useMounted } from "@/hooks/useMounted";
import { CONTACT_LIMITS, EMAIL_PATTERN } from "@/lib/contact-limits";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent";
type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: "", email: "", subject: "", message: "" };

/** mailto: links get unreliable past about 2,000 characters. */
const MAILTO_BODY_MAX = 1800;

/** The visitor's message, ready to send another way if the form can't. */
function fallbackLinks(values: Fields) {
  const signature = values.name.trim()
    ? `\n\n— ${values.name.trim()}${values.email.trim() ? ` (${values.email.trim()})` : ""}`
    : "";
  const message = values.message.trim();
  const body =
    message.length + signature.length > MAILTO_BODY_MAX
      ? `${message.slice(0, MAILTO_BODY_MAX - signature.length - 1)}…${signature}`
      : `${message}${signature}`;
  const subject = values.subject.trim() || `Message from ${values.name.trim() || "your portfolio"}`;
  return {
    email: `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    whatsapp: `https://wa.me/${profile.phoneRaw}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`,
  };
}

function validate(values: Fields): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < CONTACT_LIMITS.name.min) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < CONTACT_LIMITS.message.min)
    errors.message = `A little more detail helps: at least ${CONTACT_LIMITS.message.min} characters.`;
  return errors;
}

/**
 * Checks the fields itself, with friendlier messages than the browser's. The
 * browser's own checks stay on as a backup until this code is running. And
 * because the form uses POST, a message can never end up in the address bar.
 *
 * Sends through the site's own Node.js API (app/api/contact, Gmail SMTP). If
 * that fails, the message is never lost: the form keeps it and offers it as a
 * ready-to-send email or WhatsApp message instead.
 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const enhanced = useMounted();
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  /** Hidden field bots fill in and humans never see. */
  const [honeypot, setHoneypot] = useState("");
  /** The server couldn't send it: offer email and WhatsApp instead. */
  const [fallback, setFallback] = useState(false);

  // A form posted before this script loaded comes back as /contact?sent=1 or ?failed=1.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sent = params.has("sent");
    const failed = params.has("failed");
    if (!sent && !failed) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    if (sent) toast("Message sent — I'll reply within a day.", "success");
    // Reading the address on mount is the point here: it only exists after a reload.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else setFallback(true);
  }, []);

  const update = (key: keyof Fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const notify = (kind: "success" | "error", message: string) => toast(message, kind);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstProblem = (Object.keys(EMPTY) as (keyof Fields)[]).find((key) => nextErrors[key]);
    if (firstProblem) {
      // Takes you to the first problem, and screen readers read its message.
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#${firstProblem}`)?.focus());
      return;
    }

    setStatus("sending");
    setFallback(false);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company: honeypot }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status >= 500 || payload.fallback) {
          // Not the visitor's fault. Keep what they wrote and offer another way.
          setStatus("idle");
          setFallback(true);
          return;
        }
        throw new Error(payload.error ?? "Request failed");
      }

      setStatus("sent");
      setValues(EMPTY);
      void notify("success", "Message sent — I'll reply within a day.");
      setTimeout(() => setStatus("idle"), 6000);
    } catch (error) {
      setStatus("idle");
      if (error instanceof TypeError) {
        // The request never arrived (offline, blocked): same answer as a server failure.
        setFallback(true);
        return;
      }
      void notify(
        "error",
        error instanceof Error && error.message !== "Request failed"
          ? error.message
          : "Couldn't send that. Email me directly and it'll definitely reach me."
      );
    }
  };

  const disabled = status !== "idle";
  const links = fallbackLinks(values);
  const hasMessage = values.message.trim().length > 0;

  return (
    <form
      ref={form}
      id="contact-form"
      method="post"
      action="/api/contact"
      onSubmit={onSubmit}
      noValidate={enhanced}
      data-inspect="ContactForm"
      aria-label="Contact form"
      className="panel relative p-6 md:p-8"
    >
      <p className="mb-7 font-mono text-xs text-faint">
        <span aria-hidden="true" className="text-primary">
          POST{" "}
        </span>
        /api/contact
      </p>

      <noscript>
        <p className="mb-6 text-small text-fg">
          This form needs JavaScript. You can email me instead: {profile.email}
        </p>
      </noscript>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="name"
          label="Your name"
          value={values.name}
          error={errors.name}
          onChange={update("name")}
          disabled={disabled}
          autoComplete="name"
          placeholder="Ada Lovelace"
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={values.email}
          error={errors.email}
          onChange={update("email")}
          disabled={disabled}
          autoComplete="email"
          placeholder="you@company.com"
        />
      </div>

      <div className="mt-5">
        <Field
          id="subject"
          label="Subject"
          optional
          value={values.subject}
          onChange={update("subject")}
          disabled={disabled}
          placeholder="Full Stack role at …"
        />
      </div>

      <div className="mt-5">
        <Field
          id="message"
          label="Message"
          multiline
          value={values.message}
          error={errors.message}
          onChange={update("message")}
          disabled={disabled}
          placeholder="Tell me about the role, or what you'd like to discuss."
        />
      </div>

      {/* Honeypot — visually hidden, ignored by real users. */}
      <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company (leave blank)</label>
        <input
          id="company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={disabled}
       
        className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-primary-fill bg-primary-fill px-6 text-small font-medium text-on-primary transition-[filter] duration-200 hover:brightness-[1.06] disabled:opacity-60 sm:w-auto light:border-fg/20"
      >
        {status === "sending" && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {status === "sent" ? "Message sent ✓" : status === "sending" ? "Sending…" : "Send message"}
        {status === "idle" && <Send className="h-4 w-4" aria-hidden="true" />}
      </button>

      {fallback && (
        <div role="alert" className="mt-6 rounded-xl border border-danger/40 bg-danger/[0.06] p-4 md:p-5">
          <p className="text-small text-fg">
            The form couldn&apos;t send {hasMessage ? "your message" : "that"} just now.{" "}
            {hasMessage
              ? "It's still here. Send it straight to me instead, already written:"
              : "Please reach me directly instead:"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={hasMessage ? links.email : `mailto:${profile.email}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-small font-medium text-ink transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {hasMessage ? "Email this message" : "Email me"}
            </a>
            <a
              href={hasMessage ? links.whatsapp : `https://wa.me/${profile.phoneRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-small text-fg transition-colors hover:border-fg/40"
            >
              <SocialIcon icon="whatsapp" className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
          <p className="mt-3 text-xs text-muted">
            Or write to <span className="text-fg">{profile.email}</span> · {profile.phone}
          </p>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {status === "sent" ? "Your message was sent successfully." : ""}
      </p>
    </form>
  );
}

interface FieldProps {
  id: keyof Fields;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string;
  disabled?: boolean;
  type?: string;
  multiline?: boolean;
  optional?: boolean;
  placeholder?: string;
  autoComplete?: string;
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  type = "text",
  multiline,
  optional,
  placeholder,
  autoComplete,
}: FieldProps) {
  const describedBy = error ? `${id}-error` : undefined;
  const shared = {
    id,
    name: id,
    value,
    onChange,
    disabled,
    placeholder,
    autoComplete,
    required: !optional,
    minLength: CONTACT_LIMITS[id].min || undefined,
    maxLength: CONTACT_LIMITS[id].max,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    className: cn(
      "w-full rounded-lg border bg-bg px-3.5 py-3 text-small text-fg transition-colors placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary disabled:opacity-60",
      error ? "border-danger" : "border-line-strong hover:border-fg/30"
    ),
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="label mb-2 flex items-center gap-2"
      >
        {label}
        {optional && <span className="normal-case tracking-normal">(optional)</span>}
      </label>

      {multiline ? (
        <textarea {...shared} rows={5} className={cn(shared.className, "resize-y")} />
      ) : (
        <input {...shared} type={type} />
      )}

      {error && (
        <p id={describedBy} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
