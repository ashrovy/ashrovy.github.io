/**
 * CONTENT SCHEMAS — the contract between content files and the UI.
 *
 * Every Markdown file in src/content/<collection>/ is validated against the
 * schema below at build time. A typo or a missing required field fails the
 * build with a clear error instead of silently breaking a page.
 *
 * The file name (without .md) is the entry `id` and the URL slug:
 *   src/content/skills/ai-blog-automation.md → /skills/ai-blog-automation/
 *
 * Read CLAUDE.md → "Content schema" before changing anything here.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  DISTRIBUTION_PLATFORMS,
  EVENT_STATUS,
  EVENT_TYPES,
  INSIGHT_CATEGORIES,
  LEARNING_TRACKS,
  SKILL_CATEGORIES,
  SKILL_STATUS,
  TUTORIAL_DIFFICULTY,
  keys,
} from './config/taxonomy';

/** A URL, or an empty string meaning "not available yet". */
const optionalUrl = z.union([z.url(), z.literal('')]).default('');

/** Fields every collection shares (the "consistent metadata" contract). */
const base = {
  title: z.string().min(3),
  description: z.string().min(10).max(260),
  /** Path under /public (e.g. /images/skills/x.webp) or absolute URL. Empty → placeholder. */
  thumbnail: z.string().default(''),
  thumbnailAlt: z.string().default(''),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  /** Draft entries are never built or listed. */
  draft: z.boolean().default(false),
  /** Canonical external URL if the main version lives elsewhere. */
  externalUrl: optionalUrl,
  /** Cross-collection links, written as "<collection>/<id>", e.g. "tutorials/install-claude-skill". */
  relatedContent: z.array(z.string().regex(/^(skills|insights|events|tutorials)\/[a-z0-9-]+$/)).default([]),
  relatedProducts: z.array(reference('skills')).default([]),
  tags: z.array(z.string()).default([]),
};

const price = z
  .object({
    /** null = price not announced yet. 0 = free. */
    amount: z.number().int().nonnegative().nullable().default(null),
    currency: z.string().default('IDR'),
    /** Optional free-text override, e.g. "Bayar seikhlasnya". */
    label: z.string().optional(),
  })
  .default({ amount: null, currency: 'IDR' });

const skills = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/skills' }),
  schema: z.object({
    ...base,
    category: z.enum(keys(SKILL_CATEGORIES)),
    status: z.enum(keys(SKILL_STATUS)),
    price,
    /** Semantic version string, or empty while unreleased. */
    version: z.string().default(''),
    compatibility: z.array(z.string()).default([]),
    links: z
      .object({
        purchase: optionalUrl,
        /** Either a full URL or an internal path like /tutorials/install-claude-skill/ */
        tutorial: z.string().default(''),
        docs: z.string().default(''),
      })
      .default({ purchase: '', tutorial: '', docs: '' }),
    changelog: z
      .array(
        z.object({
          version: z.string(),
          date: z.coerce.date(),
          notes: z.array(z.string()).min(1),
        }),
      )
      .default([]),
    featured: z.boolean().default(false),
    /** Lower number = shown first. */
    order: z.number().default(100),
    /** Optional gated PDF / resource lead magnet rendered on the skill page. */
    leadMagnet: z
      .object({
        id: z.string(),
        eyebrow: z.string().default('Materi Gratis · PDF'),
        title: z.string(),
        description: z.string(),
        ctaLabel: z.string().default('Akses PDF Sekarang'),
        successTitle: z.string().default('PDF siap dibuka'),
        successNote: z
          .string()
          .default('Terima kasih! Klik tombol di bawah untuk membuka atau mengunduh PDF hasil analisisnya.'),
        downloadLabel: z.string().default('Buka PDF Hasil Analisis'),
      })
      .optional(),
    /** Optional payment confirmation + auto-verification form rendered on the skill page. */
    paymentForm: z
      .object({
        id: z.string(),
        eyebrow: z.string().default('Konfirmasi Pembayaran'),
        title: z.string(),
        description: z.string(),
        bankName: z.string(),
        accountNumber: z.string(),
        accountHolder: z.string(),
        expectedAmount: z.number().int().positive(),
        ctaLabel: z.string().default('Kirim & Verifikasi Pembayaran'),
        successTitle: z.string().default('Pembayaran terverifikasi — file siap diunduh'),
        successNote: z
          .string()
          .default(
            'Terima kasih! Link download aktif selama 24 jam dan salinannya juga sudah dikirim ke email kamu.',
          ),
        downloadLabel: z.string().default('Download File Skill (.zip)'),
        manualReviewTitle: z.string().default('Bukti transfer diterima — sedang dicek manual'),
        manualReviewNote: z
          .string()
          .default(
            'Sistem belum bisa membaca detail struk secara otomatis. Data kamu sudah masuk dan akan saya cek manual, lalu link download dikirim ke email kamu.',
          ),
      })
      .optional(),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    ...base,
    category: z.enum(keys(INSIGHT_CATEGORIES)),
    /** Override the auto-calculated reading time (minutes). */
    readingTime: z.number().int().positive().optional(),
    /**
     * Where this topic was also published. One article (this file) is the
     * full documentation; each social post is a distribution channel.
     */
    distribution: z
      .array(
        z.object({
          platform: z.enum(DISTRIBUTION_PLATFORMS),
          url: z.url(),
          publishedAt: z.coerce.date().optional(),
          label: z.string().optional(),
        }),
      )
      .default([]),
    featured: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    ...base,
    type: z.enum(keys(EVENT_TYPES)),
    track: z.enum(keys(LEARNING_TRACKS)).optional(),
    status: z.enum(keys(EVENT_STATUS)).default('scheduled'),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    /** Human-readable time, e.g. "13.00–17.00 WIB" */
    time: z.string().default(''),
    location: z.object({
      mode: z.enum(['offline', 'online', 'hybrid']),
      name: z.string(),
      city: z.string().default(''),
      mapUrl: optionalUrl,
    }),
    price,
    quota: z.number().int().positive().optional(),
    poster: z.string().default(''),
    registrationUrl: optionalUrl,
    documentation: z
      .object({
        photos: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
        recapUrl: optionalUrl,
        videoUrl: optionalUrl,
      })
      .default({ photos: [], recapUrl: '', videoUrl: '' }),
  }),
});

const tutorials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tutorials' }),
  schema: z.object({
    ...base,
    category: z.enum(['installation', 'usage', 'workflow', 'setup']),
    difficulty: z.enum(keys(TUTORIAL_DIFFICULTY)).default('beginner'),
    /** Estimated minutes to finish. */
    duration: z.number().int().positive().optional(),
    order: z.number().default(100),
  }),
});

export const collections = { skills, insights, events, tutorials };
