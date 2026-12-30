/**
 * Typed, validated access to src/data/*.json.
 * Components import from here — never import the JSON files directly —
 * so a broken config value fails the build with a readable message.
 */
import { z } from 'astro/zod';
import siteJson from '../data/site.json';
import homeJson from '../data/home.json';
import pathsJson from '../data/learning-paths.json';
import secondBrainJson from '../data/second-brain.json';

const url = z.union([z.url(), z.literal('')]);
const link = z.object({ label: z.string(), href: z.string() });

const siteSchema = z.object({
  name: z.string(),
  brand: z.string(),
  url: z.url(),
  locale: z.string(),
  lang: z.string(),
  tagline: z.string(),
  description: z.string(),
  roles: z.array(z.string()),
  photo: z.object({
    src: z.string(),
    /** Optional smaller version (≈400px wide) for mobile srcset. */
    srcSmall: z.string().optional(),
    width: z.number().int().positive().default(800),
    height: z.number().int().positive().default(1000),
    /** CSS object-position, keeps the face in frame when cropped to 4:5. */
    position: z.string().default('50% 30%'),
    alt: z.string(),
    isPlaceholder: z.boolean(),
  }),
  ogImage: z.string(),
  community: z.object({ whatsappInvite: url, name: z.string() }),
  leadCapture: z
    .object({
      endpoint: url,
    })
    .default({ endpoint: '' }),
  paymentVerification: z
    .object({
      endpoint: url,
    })
    .default({ endpoint: '' }),
  dialogika: z.object({
    name: z.string(),
    url: z.url(),
    /** Ron's role at Dialogika (shown in the ownership card and JSON-LD). */
    role: z.string().default('Founder & CEO'),
    /** Short label + sentence that state Dialogika is Ron's own business (About page, #dialogika). */
    ownershipLabel: z.string().default('Usaha milik saya'),
    ownershipNote: z.string().default(''),
    /** Official logo (white "LOGIKA" on transparent → needs a dark background). */
    logo: z.string().optional(),
    logoWidth: z.number().int().positive().optional(),
    logoHeight: z.number().int().positive().optional(),
    description: z.string(),
  }),
  socials: z.object({
    instagram: url,
    threads: url,
    tiktok: url,
    x: url,
    youtube: url,
    linkedin: url,
    github: url,
  }),
  nav: z.array(link),
  footerLinks: z.array(link),
});

const homeSchema = z.object({
  hero: z.object({
    eyebrow: z.string(),
    headline: z.string(),
    /** Part of the headline to mark with the blue highlighter (must appear in headline). */
    headlineHighlight: z.string().optional(),
    subheadline: z.string(),
    supporting: z.string(),
    primaryCta: link,
    secondaryCta: link,
    /** Label of the floating card that shows the skill currently being built. */
    nowBuildingLabel: z.string().default('Sedang dibangun'),
  }),
  ecosystem: z.object({
    eyebrow: z.string(),
    title: z.string(),
    intro: z.string(),
    cards: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        href: z.string(),
        cta: z.string(),
        icon: z.string(),
        size: z.enum(['large', 'medium']),
        external: z.boolean().optional(),
      }),
    ),
  }),
  community: z.object({
    eyebrow: z.string(),
    title: z.string(),
    description: z.string(),
    cta: z.string(),
    points: z.array(z.string()),
  }),
  about: z.object({ eyebrow: z.string(), title: z.string(), body: z.array(z.string()) }),
});

const pathsSchema = z.object({
  paths: z.array(
    z.object({ id: z.string(), number: z.string(), title: z.string(), description: z.string(), for: z.string() }),
  ),
});

const secondBrainSchema = z.object({
  /** Google Apps Script Web App URL. Empty = form disabled. */
  endpoint: url,
  title: z.string(),
  description: z.string(),
  intro: z.string(),
  treeCaption: z.string(),
  tree: z.array(z.object({ name: z.string(), note: z.string(), highlight: z.boolean().default(false) })),
  form: z.object({ title: z.string(), submit: z.string(), privacy: z.string(), closed: z.string() }),
  unlocked: z.object({ title: z.string(), intro: z.string(), steps: z.array(z.string()) }),
  interview: z.object({
    title: z.string(),
    intro: z.string(),
    groups: z.array(z.object({ file: z.string(), title: z.string(), questions: z.array(z.string()) })),
  }),
});

function parse<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid ${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const site = parse(siteSchema, siteJson, 'src/data/site.json');
export const home = parse(homeSchema, homeJson, 'src/data/home.json');
export const learningPaths = parse(pathsSchema, pathsJson, 'src/data/learning-paths.json').paths;
export const secondBrain = parse(secondBrainSchema, secondBrainJson, 'src/data/second-brain.json');

export type SocialKey = keyof typeof site.socials;
export const SOCIAL_LABELS: Record<SocialKey, string> = {
  instagram: 'Instagram',
  threads: 'Threads',
  tiktok: 'TikTok',
  x: 'X',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  github: 'GitHub',
};

/** Only socials that actually have a URL. */
export const activeSocials = (Object.keys(site.socials) as SocialKey[])
  .filter((k) => site.socials[k])
  .map((k) => ({ key: k, label: SOCIAL_LABELS[k], url: site.socials[k] }));

export const whatsappReady = site.community.whatsappInvite !== '';
