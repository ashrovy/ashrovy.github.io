#!/usr/bin/env node
/**
 * Scaffold a new content file with the correct frontmatter.
 *
 *   npm run new -- insight "Judul Artikel"
 *   npm run new -- skill "Nama Skill"
 *   npm run new -- event "Nama Event"
 *   npm run new -- tutorial "Judul Tutorial"
 *
 * Creates src/content/<collection>/<slug>.md with `draft: true`.
 * Fill in the fields, then set `draft: false` to publish.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [type, ...titleParts] = process.argv.slice(2);
const title = titleParts.join(' ').trim();
const map = { insight: 'insights', skill: 'skills', event: 'events', tutorial: 'tutorials' };

if (!map[type] || !title) {
  console.error('Usage: npm run new -- <insight|skill|event|tutorial> "Title"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

const today = new Date().toISOString().slice(0, 10);
const q = (s) => JSON.stringify(s);

const templates = {
  insight: `---
title: ${q(title)}
description: Ringkasan satu-dua kalimat (10–260 karakter).
# ai-in-action | work-system-automation | case-study-story | tools-setup | experiment-failure
category: ai-in-action
publishedAt: ${today}
draft: true
thumbnail: ''
thumbnailAlt: ''
featured: false
tags: []
relatedProducts: []
relatedContent: []
# Social posts about this same topic (instagram | threads | tiktok | x | youtube):
distribution: []
#  - platform: instagram
#    url: https://www.instagram.com/p/XXXX/
#    publishedAt: ${today}
---

Tulis artikel lengkapnya di sini.
`,
  skill: `---
title: ${q(title)}
description: Apa yang dikerjakan skill ini, dalam satu-dua kalimat.
# content-automation | research | productivity | marketing | business-ops
category: productivity
# available | coming-soon | free | beta
status: coming-soon
publishedAt: ${today}
draft: true
thumbnail: ''
thumbnailAlt: ''
price:
  amount: null   # null = belum diumumkan, 0 = gratis, angka = harga dalam IDR
  currency: IDR
version: ''
compatibility: [Claude Code]
links:
  purchase: ''
  tutorial: ''
  docs: ''
changelog: []
#  - version: 1.0.0
#    date: ${today}
#    notes: [Rilis pertama]
featured: false
order: 100
relatedContent: []
tags: []
---

## Apa yang dikerjakan skill ini

## Untuk siapa
`,
  event: `---
title: ${q(title)}
description: Ringkasan event dalam satu-dua kalimat.
type: workshop        # workshop | kopdar | webinar
track: ai-discovery   # ai-discovery | ai-practical-workshop | ai-system-builder (opsional)
status: scheduled     # scheduled | sold-out | cancelled | completed
publishedAt: ${today}
draft: true
startDate: ${today}
time: ''
location:
  mode: offline       # offline | online | hybrid
  name: ''
  city: ''
  mapUrl: ''
price:
  amount: null
  currency: IDR
# quota: 20
poster: ''
registrationUrl: ''
documentation:
  photos: []
  recapUrl: ''
  videoUrl: ''
relatedProducts: []
relatedContent: []
---

Agenda, untuk siapa, dan apa yang perlu dibawa.
`,
  tutorial: `---
title: ${q(title)}
description: Apa yang akan bisa dilakukan pembaca setelah mengikuti tutorial ini.
category: usage       # installation | usage | workflow | setup
difficulty: beginner  # beginner | intermediate | advanced
duration: 10
publishedAt: ${today}
draft: true
order: 100
relatedProducts: []
relatedContent: []
tags: []
---

## Yang kamu butuhkan

## Langkah-langkah
`,
};

const dir = join('src', 'content', map[type]);
mkdirSync(dir, { recursive: true });
const file = join(dir, `${slug}.md`);
if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}
writeFileSync(file, templates[type]);
console.log(`Created ${file}\nURL after publishing: /${map[type]}/${slug}/`);
