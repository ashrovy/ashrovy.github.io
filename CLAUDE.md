# CLAUDE.md — Instructions for AI agents working on this site

This is **Ashrovy** (https://www.ashrovy.com, custom domain via `public/CNAME`; repo ashrovy/ashrovy.github.io), the personal website & AI ecosystem of Ron Ashrovy.
Positioning: **"AI untuk Kerja Nyata."** Site language: **Bahasa Indonesia** (casual-professional, "saya"/"kamu").
Stack: Astro 7 static site · content collections · plain CSS with design tokens · GitHub Pages via Actions.

Read this whole file before changing anything. `README.md` has the human-facing how-tos.

---

## 1. Golden rules

1. **Content goes in content files, never in components.** Text, links, prices, products, events → `src/content/**` or `src/data/*.json`. Components in `src/components/` only render props/data.
2. **Never invent facts.** No fake prices, testimonials, buyer counts, statistics, event dates, social accounts or purchase links. If a value is unknown, leave it empty (`''` / `null`) — the UI already shows an honest placeholder ("Harga belum diumumkan", "Segera tersedia", "Link undangan segera dibuka").
3. **Use design tokens.** No raw hex colors, font sizes or radii in components — use `var(--…)` from `src/styles/tokens.css`. If a token is missing, add it to `tokens.css` (with a dark-mode value if it is a color).
4. **Always run `npm run build` before committing.** It runs `astro check` + build; schema errors in frontmatter fail here. Do not commit a failing build.
5. **No secrets.** Public repo. Never commit API keys, tokens or `.env` files.
6. **Don't push to `master` or deploy unless the user asked.** Pushing to `master` deploys the live site.
7. **Keep the homepage short.** It shows at most 3 skills, 3 insights, 2 upcoming events. Everything else lives on the index pages.

## 2. Where things live

| What | File |
| --- | --- |
| Site name, roles, photo, WhatsApp link, socials, nav | `src/data/site.json` |
| Homepage copy (hero, bento cards, community, about teaser) | `src/data/home.json` |
| The 3 learning tracks | `src/data/learning-paths.json` |
| `/second-brain/` copy + form endpoint (unlisted page) | `src/data/second-brain.json` |
| Enums: insight categories, platforms, skill/event statuses | `src/config/taxonomy.ts` |
| Content schemas (validation) | `src/content.config.ts` |
| Query helpers (drafts, sort, upcoming/past, prices, dates) | `src/lib/content.ts` |
| Design tokens | `src/styles/tokens.css` |
| Global styles, `.prose`, `.chip`, `.grid`, reveal animation | `src/styles/global.css` |
| `<head>` / SEO / OG / JSON-LD / header / footer | `src/layouts/BaseLayout.astro` |

Routes: `/`, `/skills/`, `/skills/[slug]/`, `/events/`, `/events/[slug]/`, `/insights/`, `/insights/[slug]/`, `/tutorials/`, `/tutorials/[slug]/`, `/about/`, `/second-brain/` (unlisted), `/rss.xml`, `/sitemap-index.xml`, `/404`.

## 3. Content schema

The **file name is the slug**: `src/content/insights/my-post.md` → `/insights/my-post/`. Use lowercase-kebab-case. Files starting with `_` are ignored (used for templates).

### Shared fields (all collections)

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | required |
| `description` | string, 10–260 chars | used for cards, meta description, OG |
| `thumbnail` | string | `/images/<collection>/<file>` in `public/`, or `''` → placeholder |
| `thumbnailAlt` | string | describe the image |
| `publishedAt` | date `YYYY-MM-DD` | required |
| `updatedAt` | date | optional |
| `draft` | boolean | `true` = not built, not listed |
| `externalUrl` | URL or `''` | canonical version elsewhere |
| `relatedContent` | `["<collection>/<id>"]` | e.g. `tutorials/install-claude-skill` |
| `relatedProducts` | `[<skill id>]` | must be an existing skill file name — build fails otherwise |
| `tags` | string[] | |

### `skills`
`category` (`content-automation` · `research` · `productivity` · `marketing` · `business-ops`), `status` (`available` · `coming-soon` · `free` · `beta`), `price: { amount: number|null, currency: 'IDR', label? }`, `version` (`''` while unreleased), `compatibility: string[]`, `links: { purchase, tutorial, docs }`, `changelog: [{ version, date, notes[] }]`, `featured`, `order` (lower = first).

### `insights`
`category` (`ai-in-action` · `work-system-automation` · `case-study-story` · `tools-setup` · `experiment-failure`), `readingTime?` (auto from word count otherwise), `featured`, `distribution: [{ platform: instagram|threads|tiktok|x|youtube, url, publishedAt?, label? }]`.
**Model:** one Markdown file = one topic = the full documentation. Social posts are distribution channels listed in `distribution`. Do not create a separate insight per platform post.

### `events`
`type` (`workshop` · `kopdar` · `webinar`), `track?` (`ai-discovery` · `ai-practical-workshop` · `ai-system-builder`), `status` (`scheduled` · `sold-out` · `cancelled` · `completed`), `startDate`, `endDate?`, `time`, `location: { mode: offline|online|hybrid, name, city, mapUrl }`, `price`, `quota?`, `poster`, `registrationUrl`, `documentation: { photos: [{src, alt}], recapUrl, videoUrl }`.
Upcoming/past is computed at build time from `endDate ?? startDate`.

### `tutorials`
`category` (`installation` · `usage` · `workflow` · `setup`), `difficulty` (`beginner` · `intermediate` · `advanced`), `duration?` (minutes), `order`.

To add a new category/platform/status: add it in `src/config/taxonomy.ts` (label map). Schemas and filters read from there automatically.

### `/second-brain/` (unlisted lead page)
Shared by link only: not in the nav, `noindex`, excluded from the sitemap. The form posts to a Google Apps Script that stores the lead and returns the prompt. **Never commit the prompt text to this public repo**, or the form can be bypassed. Backend source lives outside the repo in `../second-brain-backend/`. For local tests, set `PUBLIC_SECOND_BRAIN_ENDPOINT` to override `endpoint`.

## 4. Recipes

Always prefer the scaffolder — it writes valid frontmatter:

```bash
npm run new -- insight  "Judul"
npm run new -- skill    "Nama Skill"
npm run new -- event    "Nama Event"
npm run new -- tutorial "Judul Tutorial"
```

Then edit the created file, set `draft: false`, run `npm run build`, commit.

- **New AI Skill** → scaffold, fill fields, add 16:9 thumbnail to `public/images/skills/`, link a tutorial via `links.tutorial: /tutorials/<slug>/`.
- **New article** → scaffold insight, write body in Markdown (start with `##` headings; the page already renders the `h1`), add `distribution` entries for every social post of the same topic.
- **New event** → scaffold event; never publish without a real date, place and registration link confirmed by the user.
- **New tutorial** → scaffold tutorial; `##` headings become the table of contents.
- **Change purchase link** → `links.purchase` in the skill file. Button activates only when set **and** status is `available`/`beta`/`free`.
- **Change WhatsApp link** → `community.whatsappInvite` in `src/data/site.json`.
- **Add a social account** → `socials.<platform>` in `src/data/site.json` (empty = hidden).
- **Change nav** → `nav` in `src/data/site.json`.
- **Images** → put in `public/images/<collection>/`, use `.webp`/`.jpg`, keep under ~300 KB, 16:9 for thumbnails (1200×675), 4:5 for portraits.

## 5. Design system

> Full brand guidelines (positioning, voice & tone, messaging, logo, imagery, AI image prompts, publishing checklist): [`docs/brand-guidelines.md`](docs/brand-guidelines.md). Read it before writing copy or making visuals. `src/styles/tokens.css` stays the code source of truth for values.

Feel: modern, minimal, premium, lots of whitespace. Personal founder + independent builder — **not** a generic AI template. Avoid: heavy gradients, neon/glow, glassmorphism stacks, purple, emoji in UI, stock "AI brain" imagery.

**Colors** (semantic tokens — use these, not raw palette values):
`--color-bg` (#F8FAFC) · `--color-surface` (#FFF) · `--color-surface-soft` (#EFF6FF) · `--color-text` (#0F172A) · `--color-text-muted` (#64748B) · `--color-primary` (#2563EB, fills) · `--color-link` (blue text/links) · `--color-heading-accent` (#1E3A8A) · `--color-accent` (#38BDF8, decorative only) · `--color-border`.
Dialogika's own navy `--dialogika-navy` (#0B2B6A) + yellow `--dialogika-yellow` (#F9C72E) are used **only** on the Dialogika card. That card sits on Dark Navy (`--navy-950`) because the official logo (`public/images/brand/dialogika-logo.png`, white "LOGIKA") needs a dark background. Don't put the logo on a light surface.
Dark mode overrides semantic tokens under `:root[data-theme='dark']`. Light is the default; the toggle stores the choice in `localStorage.theme`.

**Typography:** Plus Jakarta Sans Variable (self-hosted). Fluid scale `--text-xs … --text-display`. Headings: bold/extrabold, tight tracking (`--tracking-tight`/`--tracking-tighter`).

**Spacing / shape:** 4px scale `--space-1 … --space-24`, `--section-gap` between sections. Radius: cards `--radius-lg`, big blocks `--radius-xl`, buttons & icon buttons `--radius-btn` (12px), chips/badges `--radius-full`.

**Motion:** subtle only. Add `data-reveal` to fade-up on scroll (optional `style="--reveal-delay:80ms"`). Card hover = `translateY(-3px)` + `--shadow-lg`. `prefers-reduced-motion` is respected globally.

**Buttons are raised ("timbul"):** gradient + inset top highlight + solid bottom ledge, sinking on press. Always use `<Button>` (or `.chip` / header `.icon-btn`) so they share the `--btn-*` tokens. Never hand-roll a flat button, and never put the raised effect on cards or containers. Details: brand guidelines §7.

**Components (reuse before creating new ones):** `Button` (primary/secondary/ghost/inverse, `disabled` for missing links), `SectionHeader`, `StatusBadge`, `SkillCard`, `InsightCard`, `EventCard`, `TutorialCard`, `EmptyState`, `LearningPaths`, `CommunityCTA`, `EcosystemBento`, `Hero`, `Breadcrumb`, `RelatedContent`, `Icon` (inline SVG; add new icons to its maps).

**Layout:** `.container` (max 1180px), `.container--narrow` (760px, articles), `.section`, `.section--soft` (white band), `.grid.grid--3` / `.grid--2`. Mobile-first; breakpoints used: 640, 900/960, 1024px.

**Accessibility:** semantic landmarks, one `h1` per page, `aria-labelledby` on sections, visible focus ring, skip link, `alt` on content images (decorative card images use `alt=""`), external links get `target=_blank rel="noopener noreferrer"`.

## 6. Build, preview, deploy

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build → dist/
npm run preview
```

Deployment: push to `master` → `.github/workflows/deploy.yml` builds and deploys to GitHub Pages (also daily at 00:00 WIB and on manual dispatch). Repo setting **Pages → Source** must be **GitHub Actions**.

Before finishing any change: `npm run build` passes, check the changed page at mobile (375px) and desktop widths, in light and dark mode.

## 7. Future automation (planned, not built yet)

Target pipeline: social post → expanded into article → agent writes Markdown + frontmatter (via `npm run new`) → `npm run build` → commit → GitHub Actions deploys → visible on site, RSS and sitemap.
No social-media API integration exists yet. If you add one, keep credentials in GitHub Actions secrets, never in the repo, and write generated content as normal content files so the UI stays untouched.
