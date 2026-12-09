# Ashrovy Brand Guidelines v1.1

> Last updated: 2026-12-09
> Status: Active, matching the live site at https://ashrovy.github.io
> Owner: Ron Ashrovy
> Source of truth for code: `src/styles/tokens.css`. This document describes the brand; the tokens implement it. If the two disagree, update both in the same change.

## Quick Reference

| Element | Value |
|---------|-------|
| Brand name | Ashrovy (personal brand of Ron Ashrovy) |
| Positioning | AI untuk Kerja Nyata. |
| Primary Color | #2563EB |
| Secondary Color | #1E3A8A |
| Accent | #38BDF8 (decorative only) |
| Primary Font | Plus Jakarta Sans |
| Voice | Jujur, Praktis, Hangat, Rendah hati |
| Language | Bahasa Indonesia, "saya" to "kamu" |

---

## 0. Brand Foundation

### Who Ashrovy is

Ashrovy is the personal brand of **Ron Ashrovy**: Founder & CEO Dialogika, entrepreneur, and independent AI builder. It is the home for his AI experiments, products (AI Skills), workshops, community, and documentation.

Ashrovy is **not** an online CV, a programmer portfolio, or a generic "AI agency". It is an open notebook from a business owner who builds and tests AI for his own work, then shares what works and what fails.

### Core Statements

**Mission:** Membantu orang memakai AI untuk menyelesaikan pekerjaan nyata, dengan membagikan eksperimen, tools, dan workflow yang sudah benar-benar dipakai.

**Vision:** AI menjadi alat kerja sehari-hari yang dipahami dan dikuasai banyak orang, bukan sekadar demo atau hype.

**Value proposition:** Workflow, skill, dan pelajaran AI yang sudah diuji di bisnis nyata, lengkap dengan cerita yang gagal, supaya kamu tidak perlu mulai dari nol.

**Positioning statement:** Untuk pemilik bisnis, profesional, dan kreator yang ingin AI benar-benar membantu pekerjaan mereka, Ashrovy adalah sumber eksperimen dan workflow AI dari seorang founder yang memakainya sendiri setiap hari. Berbeda dari konten AI yang berhenti di demo, Ashrovy mendokumentasikan implementasi nyata, termasuk kegagalannya.

### Core Attributes

| Attribute | Description |
|-----------|-------------|
| **Jujur** | Shows real results, including failures. Never invents numbers, testimonials or prices. |
| **Praktis** | Every piece of content ends in something usable: a workflow, a skill, a step. |
| **Builder** | Speaks from building and testing, not from theory or trend-watching. |
| **Hangat** | Talks like a peer sharing notes, not a guru on a stage. |
| **Rapi** | Clean, structured, calm. Complexity is simplified, never shown off. |

### Brand Architecture

| Entity | Relationship | Visual treatment |
|--------|--------------|------------------|
| Ashrovy | Personal brand (master) | Ashrovy blue palette, "A" mark |
| Dialogika | Ron's company (endorsed, separate brand) | Keeps its own navy #0B2B6A + yellow #F9C72E. Appears on Ashrovy only as a clearly marked link or card |
| AI Skill Store, Workshop & Kopdar, Insights, Community | Ashrovy sub-programs | Use the Ashrovy palette; no separate logos |

Never merge the two identities: Ashrovy content does not use Dialogika's yellow as a brand color, and Dialogika materials are not restyled in Ashrovy blue.

---

## 1. Color Palette

### Primary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Primary Blue | #2563EB | rgb(37,99,235) | Primary buttons, links, active states, key highlights |
| Primary Hover | #1D4ED8 | rgb(29,78,216) | Hover/pressed state of Primary Blue |
| Deep Blue | #1E3A8A | rgb(30,58,138) | Community block, heading accents, strong emphasis |

### Secondary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Light Blue | #EFF6FF | rgb(239,246,255) | Soft surfaces, icon tiles, placeholders |
| Blue 100 | #DBEAFE | rgb(219,234,254) | Text on Deep Blue, illustration fills |
| Accent Blue | #38BDF8 | rgb(56,189,248) | Decorative dots, check icons on dark blue. **Never body text** |

### Neutral Palette

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Background | #F8FAFC | rgb(248,250,252) | Page background (light mode) |
| Surface | #FFFFFF | rgb(255,255,255) | Cards, header, white bands |
| Dark Navy | #0F172A | rgb(15,23,42) | Primary text, footer background |
| Secondary Text | #64748B | rgb(100,116,139) | Descriptions, meta text, captions |
| Border | #E2E8F0 | rgb(226,232,240) | Card borders, dividers |
| Border Strong | #CBD5E1 | rgb(203,213,225) | Hover borders, dashed empty states |

### Semantic Colors

| State | Hex | Usage |
|-------|-----|-------|
| Available (success) | #166534 on #DCFCE7 | "Available" product badge |
| Free (info) | #075985 on #E0F2FE | "Free" product badge |
| Beta (warning) | #92400E on #FEF3C7 | "Beta" product badge |
| Coming Soon (neutral) | #334155 on #F1F5F9 | "Coming Soon" product badge |

### Dark Mode

Light mode is the default. Dark mode only changes semantic tokens:

| Role | Light | Dark |
|------|-------|------|
| Background | #F8FAFC | #0B1120 |
| Surface | #FFFFFF | #111A2E |
| Text | #0F172A | #E2E8F0 |
| Muted text | #64748B | #94A3B8 |
| Link / accent text | #2563EB | #60A5FA |
| Button fill | #2563EB | #2563EB (unchanged, keeps white text at 5.17:1) |

### Accessibility

Measured contrast (WCAG 2.1):

- Dark Navy #0F172A on white: 17.85:1 (AAA). On Background #F8FAFC: 17.06:1 (AAA)
- Primary Blue #2563EB on white: 5.17:1 (AA). White text on Primary Blue buttons: 5.17:1 (AA). On Light Blue #EFF6FF: 4.75:1 (AA)
- Secondary Text #64748B on white: 4.76:1 (AA). On #F8FAFC: 4.55:1 (AA, the minimum, so do not lighten it further). On #EFF6FF: 4.37:1, **fails** for body text, so use Dark Navy or Deep Blue on Light Blue surfaces
- Deep Blue #1E3A8A on white: 10.36:1 (AAA). Blue 100 #DBEAFE on Deep Blue: 8.49:1 (AAA)
- Accent Blue #38BDF8 on white: 2.14:1, **decorative only**
- Slate #94A3B8 on white: 2.56:1, **not for text in light mode** (OK in dark mode: 6.76:1 on #111A2E)
- Dark mode: text #E2E8F0 on #0B1120 15.27:1; link #60A5FA on #0B1120 7.41:1
- Dialogika yellow #F9C72E on Dialogika navy #0B2B6A: 8.44:1

### Color Ratio

Roughly **70% neutral** (background, white, navy text), **20% blue family** (buttons, links, soft surfaces, one strong blue block per page), **10% accent** (sky dots, badges). One saturated blue block per screen at most.

---

## 2. Typography

### Font Stack

```css
--font-heading: 'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif;
--font-body: 'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif;
--font-mono: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
```

Plus Jakarta Sans was designed in Indonesia (for Jakarta's city branding). It is modern and geometric, and it stays friendly. One family is used for everything; hierarchy comes from size, weight and tracking, not from a second typeface.

### Type Scale

Fluid sizes (`clamp`) scale between mobile and desktop.

| Element | Size (Desktop) | Size (Mobile) | Weight | Line Height |
|---------|----------------|---------------|--------|-------------|
| Display (hero H1) | 76px | 40px | 800 | 1.02, tracking −0.045em |
| H1 (page) / H2 (section) | 52px | 32px | 700 | 1.1, tracking −0.04em |
| H2 (article) | 36px | 26px | 700 | 1.3 |
| H3 | 26px | 21px | 700 | 1.3 |
| Body Large | 21px | 18px | 400 | 1.6 |
| Body | 16px | 16px | 400 | 1.6 (articles 18px / 1.75) |
| Small | 14px | 14px | 500 | 1.5 |
| Caption / Eyebrow | 12px | 12px | 600, UPPERCASE, +0.08em | 1.4 |

### Rules

- Headlines are short, bold and tightly tracked. Sentence case, ending with a full stop when it is a statement ("AI untuk Kerja Nyata.").
- Eyebrow labels (small uppercase blue text) sit above section titles.
- Maximum line length: around 65 characters for body text (`--container-narrow` 760px for articles).
- Never use more than 3 weights on one screen.

### Font Loading

Self-hosted through `@fontsource-variable/plus-jakarta-sans`, so there are no Google Fonts requests. For off-site materials (slides, Canva), install Plus Jakarta Sans from Google Fonts.

---

## 3. Logo Usage

### Variants

| Variant | File | Use Case |
|---------|------|----------|
| Mark + wordmark | `src/components/Logo.astro` | Site header and footer, documents |
| Mark only | `public/favicon.svg` | Favicon, avatars, small spaces |
| Social card | `public/og-default.png` | Default link preview (1200×630) |

**Construction:** a rounded square (radius 25% of width) in Primary Blue #2563EB, a white geometric "A", and an Accent Blue #38BDF8 dot at the top right. The dot is the "spark": one small idea that grows into a working system. The wordmark "Ashrovy" is set in Plus Jakarta Sans ExtraBold (800) with −0.025em tracking, in Dark Navy (light backgrounds) or #F8FAFC (dark backgrounds).

### Clear Space

Minimum clear space on every side = half the mark's width.

### Minimum Size

| Context | Minimum Width |
|---------|---------------|
| Digital, mark + wordmark | 110px |
| Digital, mark only | 16px (favicon), 24px elsewhere |
| Print, mark + wordmark | 30mm |
| Print, mark only | 8mm |

### Don'ts

- Don't rotate, skew or stretch the mark
- Don't recolor the mark outside Primary Blue, white or Dark Navy
- Don't remove or move the accent dot
- Don't add shadows, glows, gradients or outlines
- Don't place it on photos or busy backgrounds without a solid surface behind it
- Don't combine it with the Dialogika logo into one lockup

---

## 4. Voice & Tone

### Brand Personality

| Trait | Description |
|-------|-------------|
| **Jujur** | Says what worked and what failed. States limits and unknowns plainly. |
| **Praktis** | Gets to the point; every post leaves the reader with something to try. |
| **Hangat** | Sounds like a peer sharing notes over coffee, not a seminar speaker. |
| **Rendah hati** | Confident about what he has tested, modest about everything else. |

### Voice Chart

| Trait | We Are | We Are Not |
|-------|--------|------------|
| Jujur | Transparan, apa adanya, berani cerita gagal | Pamer hasil, klaim berlebihan |
| Praktis | Langsung ke inti, bisa langsung dicoba | Teoritis, bertele-tele |
| Hangat | Santai, "saya–kamu", seperti teman | Kaku, formal, menggurui |
| Rendah hati | Yakin pada yang sudah diuji | Sok ahli, "guru AI" |

### We Sound Like

- "Saya coba workflow ini selama dua minggu. Ini yang berhasil, dan ini yang tidak."
- "Kalau kamu baru mulai, cukup pakai langkah pertama dulu."
- "Eksperimen ini gagal. Tapi dari sini saya belajar satu hal penting."

### We Don't Sound Like

- "Rahasia AI yang akan mengubah hidupmu 100%!"
- "Dengan memanfaatkan sinergi solusi AI terdepan…"
- "Kamu ketinggalan zaman kalau belum pakai AI."

### Tone by Context

| Context | Tone | Example |
|---------|------|---------|
| Homepage / landing | Tenang, percaya diri, ringkas | "Saya membangun, menguji, dan membagikan apa yang benar-benar bisa digunakan." |
| Insights / artikel | Bercerita, reflektif, konkret | "Banyak konten AI berhenti di demo." |
| Tutorial | Jelas, langkah demi langkah, imperatif | "Salin foldernya ke `~/.claude/skills/`." |
| Product (AI Skill) | Faktual, fokus manfaat, tanpa hype | "Skill untuk membantu proses produksi artikel blog." |
| Unknown / empty states | Jujur, tidak dramatis | "Belum ada jadwal yang diumumkan." / "Harga belum diumumkan." |
| Failure stories | Terbuka, fokus pelajaran | "Yang gagal juga diceritakan." |
| Community CTA | Mengajak, setara | "Belajar dan bereksperimen dengan AI bersama." |

### Language Rules

- Bahasa Indonesia is the primary language. Use "saya" for Ron and "kamu" for the reader. Avoid "Anda" except in formal B2B documents.
- Common English tech terms (AI, workflow, automation, agent, skill, tools) are fine. Don't translate them awkwardly, and don't italicize them.
- Navigation and product labels may stay in English (Home, AI Skills, Join Community), as on the site.
- Numbers and claims must come with their source or real experience. If there is no data, don't write a number.

### Prohibited Terms

| Avoid |
|-------|
| Revolusioner |
| Rahasia |
| Dijamin / garansi hasil |
| Guru AI / pakar AI |
| Sinergi |
| Leverage / memanfaatkan secara maksimal |
| Game changer |
| 100% otomatis |

### Why these terms are banned

- **Revolusioner, game changer:** hype. We show results instead.
- **Rahasia:** clickbait. Nothing here is secret.
- **Dijamin / garansi hasil:** we don't promise outcomes we can't control.
- **Guru AI / pakar AI:** Ron is a builder who experiments, not a guru.
- **Sinergi, leverage:** corporate jargon. Say "pakai" or "gunakan".
- **100% otomatis:** rarely true. Be specific about what is automated.

### Forbidden Phrases

- "Tanpa perlu belajar apa pun"
- "Hasilkan jutaan rupiah dengan AI"
- "AI akan menggantikan pekerjaanmu"
- Fake urgency: "Hanya hari ini!", "Sisa 2 slot!" (unless literally true and verifiable)

---

## 5. Messaging

### Primary Message

**AI untuk Kerja Nyata.** Eksperimen AI, apps, dan automation untuk bikin kerja harian lebih simpel. Yang berhasil dibagikan, yang gagal juga diceritakan.

### Supporting Messages

| Message | Audience Need | Proof Point |
|---------|---------------|-------------|
| Sudah dipakai sendiri, bukan teori | "Apakah ini benar-benar jalan?" | Ron runs Dialogika and uses these workflows in it |
| Tidak perlu mulai dari nol | Limited time to build | Ready-to-use Claude Skills with install tutorials |
| Yang gagal juga diceritakan | Tired of polished AI hype | Dedicated "Experiment & Failure" category |
| Belajar bareng, bukan sendirian | Needs peers and feedback | WhatsApp community, workshops, Kopdar AI |
| Dari kenal AI sampai bangun sistem | Different starting levels | Three tracks: AI Discovery → Practical Workshop → System Builder |

### Elevator Pitches

**5 detik:** Ashrovy: AI untuk kerja nyata.

**30 detik:** Saya Ron Ashrovy, founder Dialogika. Saya bereksperimen dengan AI, automation, dan agent untuk pekerjaan saya sendiri. Yang berhasil saya rapikan jadi skill dan workflow siap pakai, dan yang gagal saya ceritakan apa adanya.

### Message by Audience

| Audience | Pain Point | Key Message | CTA |
|----------|------------|-------------|-----|
| Pemilik bisnis / UMKM | Tidak tahu AI bisa bantu di mana | Mulai dari satu pekerjaan yang paling sering diulang | Join Community / AI Discovery |
| Profesional & tim kecil | Hasil AI tidak konsisten | Pakai workflow yang sudah diuji, bukan prompt acak | Explore AI Skills |
| Content creator / marketer | Produksi konten makan waktu | Otomatisasi riset dan draft, tetap kendali di kamu | AI Blog Automation Skill |
| Builder / tech-savvy | Ingin AI bekerja sebagai sistem | Bangun agent dan agentic workflow sendiri | AI System Builder |

---

## 6. Imagery Guidelines

### Photography Style

- **Subject:** Ron at work, either at a laptop, whiteboard or workshop, or with the community. Real moments, never stock "businessman with hologram".
- **Lighting:** Natural, soft daylight. Calm and bright.
- **Color treatment:** Natural skin tones, slightly cool. Do not tint photos blue.
- **Portrait crop:** 4:5 for profile and hero. Leave headroom and keep the background uncluttered.

### Illustrations & Thumbnails

- Flat, structured diagrams: cards, numbered steps (01, 02, 03), arrows, grid lines.
- Palette: Light Blue surfaces, Primary Blue for the single most important element, Deep Blue text.
- Rounded rectangles (radius ~20–28px at 1200px width), 2–3px strokes.
- Thumbnails are 16:9 (1200×675). Social preview images are 1200×630.

### Icons

- Style: outlined, 24px grid, 1.8px stroke, round caps and joins.
- Fill: none, except brand/platform glyphs (Instagram, WhatsApp, …), which are solid.
- Placed in Light Blue rounded tiles (radius 14px) on cards.

---

## 7. Design Components

### Buttons

Ashrovy buttons are **raised ("timbul")**: they look like physical keys that sit above the page and sink when pressed. This is the one deliberately skeuomorphic element in an otherwise flat, minimal system. It makes every action feel tangible.

**Anatomy (all from tokens `--btn-*` in `tokens.css`):**

1. Vertical gradient, lighter on top
2. 1px inset highlight along the top edge
3. Solid 1px border, one step darker than the fill
4. Solid bottom "ledge": a hard shadow of 3px (sm), 4px (md) or 5px (lg)
5. Soft colored glow underneath
6. 1px dark text-shadow on blue buttons

| Type | Gradient (top → bottom) | Text | Ledge | Radius |
|------|-------------------------|------|-------|--------|
| Primary | #3B82F6 → #1E40AF, border #1D4ED8, highlight #93C5FD | #FFFFFF + text-shadow | #172F73 | 12px |
| Secondary | #FFFFFF → #E8EDF4, border #CBD5E1 | #0F172A (hover: Primary Blue) | #A9B6C9 | 12px |
| Inverse (on Deep Blue) | #FFFFFF → #E6EEFC | #1E3A8A | #0F2A6B | 12px |
| Ghost | none (flat text link) | #2563EB | none | n/a |
| Disabled (missing link) | Same type, 60% opacity, no ledge | Honest label ("Segera tersedia") | none | 12px |

**States:**

| State | Behavior |
|-------|----------|
| Hover | Primary: the gradient flips (darker on top). Secondary/Inverse: slight brightening |
| Active (pressed) | Moves down by the ledge height, ledge disappears, inner shadow appears (120ms) |
| Focus | 2px Primary Blue focus ring, 3px offset |
| Reduced motion | No press movement; color changes only |

**Same language, smaller scale:** filter chips (pill, 2px ledge; active chip uses the primary gradient), header icon buttons (2px ledge), and icon tiles (quiet 2px light-blue ledge).

**Accessibility:** white text sits on the middle of the gradient, which stays ≥ 4.7:1 (from 30% of the height downward). Do not move text to the top edge, and don't lighten `--btn-primary-top` beyond #3B82F6. Minimum height is 44px (md/lg) or 40px (sm).

**Don'ts:** no rounded-pill primary buttons, no glossy "shine" overlays, no 3D on cards or containers. Only interactive controls are raised.

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps |
| sm | 8px | Chip gaps, compact elements |
| md | 16px | Standard spacing |
| lg | 24px | Card padding |
| xl | 32px | Large gaps |
| 2xl | 48px | Header-to-content |
| section | 64–120px (fluid) | Between page sections |

### Border Radius

| Element | Radius |
|---------|--------|
| Buttons, icon buttons | 12px (`--radius-btn`) |
| Chips / badges | 9999px |
| Small tiles (icon tiles) | 14px |
| Cards | 20px |
| Large blocks (community, hero photo) | 28px |

### Layout Patterns

- **Bento grid** for overviews (homepage ecosystem): one large featured tile in Primary Blue, the rest white.
- **Hero** marks the key phrase ("Kerja Nyata.") with a light-blue highlighter stroke and shows a live "Sedang dibangun" card pulled from the skills content (never invented).
- **Cards** have a white surface, 1px border and 20px radius. On hover they lift 3px with a soft blue-tinted shadow.
- **Generous whitespace.** Sections alternate between Background and white bands.
- **Motion:** subtle fade-up on scroll (600ms ease-out), respecting `prefers-reduced-motion`. No parallax, no bouncing.

---

## AI Image Generation

### Base Prompt Template

```
Clean, minimal editorial illustration in a modern flat style. Light background #F8FAFC with soft light-blue surfaces #EFF6FF, one primary blue #2563EB focal element, deep blue #1E3A8A text accents, small sky-blue #38BDF8 highlight dot. Rounded rectangles, thin grid lines, structured diagram-like composition, generous whitespace, soft even lighting, calm and trustworthy mood. No neon, no glow, no purple, no robots, no holograms.
```

### Style Keywords

| Category | Keywords |
|----------|----------|
| **Lighting** | soft daylight, even, bright, natural |
| **Mood** | calm, practical, trustworthy, focused |
| **Composition** | structured, grid-based, generous whitespace, single focal point |
| **Treatment** | flat, low contrast background, crisp edges, matte |
| **Aesthetic** | modern minimal, editorial, Swiss-inspired, workspace |

### Visual Mood Descriptors

- A tidy desk where real work gets done
- Notes and diagrams from a working session
- Quiet confidence: clear, not flashy

### Visual Don'ts

| Avoid | Reason |
|-------|--------|
| Glowing brains, robots, holograms | Generic AI clichés; contradict "kerja nyata" |
| Neon, heavy gradients, purple palettes | Off-brand and looks like every AI template |
| Stock photos of people pointing at screens | Inauthentic |
| Dense dashboards with fake numbers | Implies data we don't have |
| Dialogika yellow as a main color | Belongs to the Dialogika brand |

### Example Prompts

**Hero Banner:**
```
Minimal flat illustration of a clean workspace diagram: four rounded cards connected by thin lines labeled step 01 to 04, the last card filled in primary blue #2563EB, others light blue #EFF6FF, on an off-white #F8FAFC background with faint grid lines, small sky-blue #38BDF8 dot accent, lots of whitespace, editorial style, no text other than numbers.
```

**Social Media Post:**
```
Square 1080x1080 flat graphic, off-white background #F8FAFC, a large rounded white card with thin #E2E8F0 border, a bold navy #0F172A headline area at top, a small primary blue #2563EB pill label, simple outlined icon in a light-blue tile, minimal and calm, editorial layout, no people, no robots.
```

---

## 8. Brand Checklist (before publishing)

- [ ] Uses only palette colors; at most one saturated blue block per screen
- [ ] Text contrast is at least 4.5:1 (check with the Accessibility section above)
- [ ] Plus Jakarta Sans, at most 3 weights
- [ ] Copy is in Bahasa Indonesia, "saya–kamu", with no prohibited terms
- [ ] No invented prices, numbers, testimonials, dates or links. Unknowns use an honest placeholder
- [ ] Failures are labeled as such ("Experiment & Failure"), not hidden
- [ ] Dialogika appears with its own colors, clearly as a separate brand
- [ ] Images follow the imagery rules; no AI clichés

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-09 | Initial guidelines, documented from the live site. Light-mode `--color-text-subtle` raised from #94A3B8 to #64748B for AA contrast |
| 1.1 | 2026-12-09 | Raised ("timbul") buttons, chips, icon buttons and icon tiles; button radius 12px; hero highlighter + "Sedang dibangun" card |
