# priyank.dev — portfolio

Portfolio site for Priyank Baldaniya, MERN stack developer.
Next.js 16 (App Router), TypeScript, Tailwind CSS v4, and a 3D hero drawn
directly with WebGL2 (`src/components/home/scene`), without a 3D library.

All content is static and lives in `src/data` — there is no CMS and no runtime
data fetching. Every page except the contact API is prerendered at build time.

## Getting started

```bash
npm install
npm run dev                  # http://localhost:3000
```

```bash
npm run build && npm start   # production build
npm run lint                 # eslint, zero warnings allowed
npx tsc --noEmit             # typecheck
```

### Environment variables

Set these in `.env.local`, and in the hosting dashboard for the live site.
Never commit them.

| Name | Needed for |
| --- | --- |
| `EMAIL_USER` | Gmail address that sends contact form messages |
| `EMAIL_PASS` | Gmail **app password** for that address |
| `NEXT_PUBLIC_SITE_URL` | The live address, if it isn't `https://priyankbaldaniya.vercel.app` |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Optional: search console verification |

## Editing content

Everything a visitor reads comes from one directory. Nothing else needs touching.

| File | What it holds |
| --- | --- |
| `src/data/profile.ts` | Name, role, tagline, bio, contact details, socials |
| `src/data/stats.ts` | Résumé page figures, counted from the content |
| `src/data/experience.ts` | Work history (one entry per company, with its stages) and education |
| `src/data/projects.ts` | Project case studies — each one generates `/projects/<slug>` |
| `src/data/skills.ts` | Skill groups |
| `src/data/approach.ts` | Contact page FAQ |
| `src/data/posts.ts` | Blog articles — each one generates `/blog/<slug>`. Text only, no code blocks. Reading times are calculated for you |
| `src/data/navigation.ts` | Header and footer links |

Total experience is never written down: it's computed from `profile.careerStart`
by `src/lib/experience.ts` at render time, and pages revalidate daily so the
figure stays current. Don't hardcode a duration anywhere in the content.

Every file is typed against `src/types/index.ts`, so a malformed entry fails the
build rather than the page. Adding a project or post automatically adds it to the
sitemap, the RSS feed, the ⌘K palette and its own generated OG image — no other
edits required.

## Architecture

```
src/
  app/               routes; (site) group shares the chrome
    api/contact/     contact form handler (validation + rate limit + honeypot)
    opengraph-image  generated social cards, one per route
    sitemap · robots · manifest · rss.xml
  components/
    features/        command palette and scroll reveals
    blog/  contact/  home/  layout/  projects/  ui/
  data/              all site content (see above)
  hooks/             useScrollSpy, useScrolled, useMediaQuery, useMounted, …
  lib/               site config, metadata builder, JSON-LD, OG renderer, utils
  types/             content contracts
```

Server Components are the default. `"use client"` appears only where there's real
interactivity, such as the 3D hero, canvas visuals, navigation, command palette
and contact form. Scroll reveals use one shared observer. Data files are large,
so don't import `projects` or `posts` into browser code: pass in only what it
needs, as `src/lib/search-index.ts` does.

## SEO

- Per-route canonical URL, OpenGraph and Twitter metadata via `src/lib/seo.ts`
- JSON-LD graph (`Person`, `WebSite`, `ProfilePage`, `BlogPosting`, `CreativeWork`,
  `BreadcrumbList`, `FAQPage`) via `src/lib/json-ld.ts`
- Generated 1200×630 OG image per page, project and article
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `rss.xml`
- Semantic landmarks, skip link, visible focus rings, `prefers-reduced-motion`
  honoured globally

Canonical URLs and the sitemap are built from `NEXT_PUBLIC_SITE_URL`, so set it
before deploying to any other address.

## Contact form

`POST /api/contact` validates input, rejects bot submissions via a honeypot field,
rate-limits to 3 messages per minute per IP, and sends through Gmail SMTP using
`EMAIL_USER` / `EMAIL_PASS`. Without those variables the endpoint returns a 503 and
the UI tells the visitor to email directly, so the site still works unconfigured.

## Theming

The site is dark only. Colours are CSS custom properties in
`src/app/globals.css`, mapped into Tailwind's theme. The colours of the 3D
hero are set in `src/components/home/scene`. `CombPreview.tsx` draws the same
comb straight away, and stays if WebGL isn't available.

## Placeholders

Text after `TODO:` and results without a measured value show in development
only. `src/lib/placeholders.ts` hides them on the live site. Never invent a
number to fill one in.

## "EPERM: operation not permitted, rename" on Windows

VS Code extensions that read files in `.next` as they change can lock them
and break `npm run dev`. `.vscode/settings.json` keeps extensions away from
those files, so keep it when moving the project.
