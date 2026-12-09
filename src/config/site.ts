/**
 * Typed, validated access to src/data/*.json.
 * Components import from here — never import the JSON files directly —
 * so a broken config value fails the build with a readable message.
 */
import { z } from 'astro/zod';
import siteJson from '../data/site.json';
import homeJson from '../data/home.json';
import pathsJson from '../data/learning-paths.json';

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
  photo: z.object({ src: z.string(), alt: z.string(), isPlaceholder: z.boolean() }),
  ogImage: z.string(),
  community: z.object({ whatsappInvite: url, name: z.string() }),
  dialogika: z.object({ name: z.string(), url: z.url(), description: z.string() }),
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
    subheadline: z.string(),
    supporting: z.string(),
    primaryCta: link,
    secondaryCta: link,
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
