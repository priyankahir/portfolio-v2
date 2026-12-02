import { profile } from "@/data/profile";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";
import { siteConfig } from "@/lib/site";

export const alt = siteConfig.title;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    eyebrow: profile.availability.label,
    title: "I build, ship and support production web apps.",
    subtitle: `${profile.role} & Application Support · ${profile.location}`,
    chips: ["React.js", "Next.js", "Node.js", "REST APIs", "Production support"],
  });
}
