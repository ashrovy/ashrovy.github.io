# Ashrovy — AI untuk Kerja Nyata

Personal website & AI ecosystem of **Ron Ashrovy** (Founder & CEO Dialogika, AI builder).
Live at **https://www.ashrovy.com** (custom domain on GitHub Pages, `public/CNAME`) · built with [Astro](https://astro.build) · hosted on GitHub Pages.

> Working with an AI agent (Claude Code etc.)? Read [`CLAUDE.md`](./CLAUDE.md) first — it has the rules that keep the design and content consistent.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + static build into dist/
npm run preview    # serve the built dist/ locally
```

Requires Node 22.23+ (CI uses Node 24).

## Project structure

```
.
├── .github/workflows/deploy.yml   # Build + deploy to GitHub Pages (push to master, daily, manual)
├── public/                        # Static files served as-is (images, favicon, og image, robots.txt)
│   └── images/{skills,insights,events,tutorials,placeholders}/
├── scripts/new-content.mjs        # `npm run new` content scaffolder
├── src/
│   ├── content/                   # ← CONTENT LAYER (Markdown + frontmatter)
│   │   ├── skills/                #   AI Skill products         → /skills/<file>/
│   │   ├── insights/              #   Articles & experiments    → /insights/<file>/
│   │   ├── events/                #   Workshops & kopdar        → /events/<file>/
│   │   └── tutorials/             #   Tutorials                 → /tutorials/<file>/
│   ├── data/                      # ← SITE CONFIG (JSON)
│   │   ├── site.json              #   name, socials, WhatsApp link, nav, photo
│   │   ├── home.json              #   homepage copy (hero, bento cards, community, about)
│   │   └── learning-paths.json    #   the 3 learning tracks
│   ├── content.config.ts          # Content schemas (validated at build)
│   ├── config/
│   │   ├── site.ts                # Validated access to src/data/*.json
│   │   └── taxonomy.ts            # Categories, platforms, statuses (single source)
│   ├── lib/content.ts             # Query helpers (drafts, sorting, dates, prices)
│   ├── styles/tokens.css          # ← DESIGN TOKENS (colors, type, spacing, radius…)
│   ├── styles/global.css          # Reset, utilities, prose, motion
│   ├── components/                # Reusable UI (PRESENTATION LAYER — no hardcoded content)
│   ├── layouts/BaseLayout.astro   # <head>, SEO, Open Graph, header, footer
│   └── pages/                     # Routes
├── CLAUDE.md                      # Instructions for AI agents
└── astro.config.mjs
```

**Content and presentation are separated.** Text, links and products live in `src/content/` and `src/data/`. Components only render what they are given.

## Common tasks

### Add a new article (insight)

```bash
npm run new -- insight "Judul Artikel"
```

This creates `src/content/insights/judul-artikel.md` with `draft: true`. Fill in the frontmatter, write the article in Markdown, set `draft: false`, commit and push.

Categories: `ai-in-action`, `work-system-automation`, `case-study-story`, `tools-setup`, `experiment-failure`.

**One topic, many platforms.** If the same topic was posted on social media, list each post in `distribution`:

```yaml
distribution:
  - platform: instagram   # instagram | threads | tiktok | x | youtube
    url: https://www.instagram.com/p/XXXX/
    publishedAt: 2026-12-10
  - platform: youtube
    url: https://www.youtube.com/watch?v=XXXX
```

The article page shows them under "Juga dibagikan di", and the platform filter on `/insights/` picks them up.

### Add a new AI Skill

```bash
npm run new -- skill "Nama Skill"
```

Key fields: `status` (`available` | `coming-soon` | `free` | `beta`), `price.amount` (`null` = not announced, `0` = free, number = IDR), `version`, `compatibility`, `links.purchase`, `links.tutorial`, `links.docs`, `changelog`. Put the thumbnail (16:9, e.g. 1200×675) in `public/images/skills/` and reference it as `/images/skills/<file>`.

### Change a purchase link

Edit `links.purchase` in `src/content/skills/<skill>.md`. The "Beli" button only becomes active when `links.purchase` is set **and** `status` is `available`, `beta` or `free`.

### Add an event

```bash
npm run new -- event "Kopdar AI Jakarta Januari"
```

Fill in `startDate`, `time`, `location`, `price`, `quota`, `registrationUrl`, optional `poster`. Events move from "Upcoming" to "Past" automatically, based on the build date (the deploy workflow rebuilds daily). After the event, add photos to `documentation.photos` (files in `public/images/events/`) and optionally `recapUrl` / `videoUrl`.

### Add a tutorial

```bash
npm run new -- tutorial "Cara Memakai X"
```

Link it from a skill via `links.tutorial: /tutorials/<slug>/`.

### Change the WhatsApp community link

Edit `src/data/site.json`:

```json
"community": { "whatsappInvite": "https://chat.whatsapp.com/XXXX", ... }
```

While empty, every "Join WhatsApp Community" button shows a disabled state with "Link undangan segera dibuka".

### Add social media links

Fill in `socials` in `src/data/site.json`. Empty values are hidden everywhere.

### Replace the profile photo

Put the photo in `public/images/` (portrait 4:5, ≥ 800×1000, `.webp` or `.jpg`) and update `photo.src` in `src/data/site.json`; set `isPlaceholder` to `false`.

## Build & deployment

1. Work on a branch, run `npm run build` locally — it runs `astro check` and fails on any schema or type error.
2. Merge to `master` and push.
3. GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys to GitHub Pages.

**One-time setup:** in the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions** (the old site used "Deploy from a branch").

## Automation-ready content flow

The structure is designed so an AI agent can publish without touching UI code:

1. Content is posted on social media.
2. The topic is expanded into a full article / documentation.
3. An agent creates the Markdown file + frontmatter (`npm run new -- insight "…"`).
4. The agent runs `npm run build` to validate, then commits to GitHub.
5. GitHub Actions deploys automatically.
6. The article appears on the site, in the RSS feed and the sitemap.

## SEO & performance

- Per-page `<title>`, description, canonical URL, Open Graph & Twitter cards (`BaseLayout.astro`)
- JSON-LD: `Person` (default), `BlogPosting` (insights), `Event` (events)
- `/sitemap-index.xml` (via `@astrojs/sitemap`), `/rss.xml` (insights), `robots.txt`
- Self-hosted variable font, no JS frameworks, images lazy-loaded with explicit dimensions

## Legacy site

The previous Bootstrap template site is preserved on the `backup/legacy-2019` branch (and in `master` history).

## Security

This is a public repository. Never commit API keys, tokens, `.env` files or private data. The site has no backend and needs no secrets.
