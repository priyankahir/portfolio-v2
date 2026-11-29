import { ContactForm } from "@/components/contact/ContactForm";
import { CopyButton } from "@/components/ui/CopyButton";
import { Section, SectionHeading } from "@/components/ui/Section";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { currentPosition } from "@/data/experience";
import { profile } from "@/data/profile";

/**
 * `standalone` is used on /contact, where this section is the page body
 * under the PageHeader, so it renders without the numbered home heading.
 */
export function Contact({ standalone = false }: { standalone?: boolean }) {
  const channels = profile.socials.filter((social) => social.handle);

  return (
    <Section id={standalone ? undefined : "contact"} inspect="Contact" tinted={!standalone} defer={!standalone}>
      {!standalone && (
        <SectionHeading
          section="contact"
          title={
            <>
              Hiring for a MERN role? <em className="text-muted">Let&apos;s talk.</em>
            </>
          }
          description="Open to MERN stack and full stack roles: on-site in Ahmedabad, hybrid or remote. I read every message and usually reply within a day."
        />
      )}

      <div className="grid-12 gap-y-10">
        <div className="col-span-12 min-w-0 lg:col-span-5">
          <ul className="divide-y divide-line border-y border-line">
            {channels.map((social) => {
              const external = social.url.startsWith("http");
              const copyValue =
                social.icon === "mail" ? profile.email : social.icon === "whatsapp" ? profile.phone : null;
              return (
                <li key={social.label} className="flex items-center gap-4 py-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted">
                    <SocialIcon icon={social.icon} className="h-4 w-4" />
                  </span>
                  <a
                    href={social.url}
                    target={external ? "_blank" : undefined}
                    rel={external ? "me noopener noreferrer" : undefined}
                    className="group min-w-0 flex-1"
                  >
                    <span className="label block">{social.label}</span>
                    <span className="block truncate text-small text-fg transition-colors group-hover:text-primary">
                      {social.handle}
                    </span>
                  </a>
                  {copyValue && <CopyButton value={copyValue} label={social.label} />}
                </li>
              );
            })}
          </ul>

          <p className="mt-6 flex items-start gap-3 text-small text-muted">
            <span aria-hidden="true" className="pulse-dot mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span>
              <span className="text-fg">{profile.availability.label}.</span> Currently{" "}
              {currentPosition.title} at {currentPosition.company}, based in {profile.location}.
            </span>
          </p>
        </div>

        <div className="col-span-12 min-w-0 lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
