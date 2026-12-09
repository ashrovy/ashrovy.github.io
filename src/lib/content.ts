/**
 * Content helpers: every page reads collections through these functions so
 * that draft filtering, sorting and date logic stay consistent site-wide.
 */
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import { site } from '@/config/site';

export type Skill = CollectionEntry<'skills'>;
export type Insight = CollectionEntry<'insights'>;
export type Event = CollectionEntry<'events'>;
export type Tutorial = CollectionEntry<'tutorials'>;

const byDateDesc = (a: { data: { publishedAt: Date } }, b: { data: { publishedAt: Date } }) =>
  b.data.publishedAt.getTime() - a.data.publishedAt.getTime();

export async function getSkills(): Promise<Skill[]> {
  const items = await getCollection('skills', ({ data }) => !data.draft);
  return items.sort((a, b) => a.data.order - b.data.order || byDateDesc(a, b));
}

export async function getInsights(): Promise<Insight[]> {
  const items = await getCollection('insights', ({ data }) => !data.draft);
  return items.sort(byDateDesc);
}

export async function getTutorials(): Promise<Tutorial[]> {
  const items = await getCollection('tutorials', ({ data }) => !data.draft);
  return items.sort((a, b) => a.data.order - b.data.order || byDateDesc(a, b));
}

/** Upcoming = not finished yet at build time. GitHub Actions rebuilds daily. */
export async function getEvents(): Promise<{ upcoming: Event[]; past: Event[]; all: Event[] }> {
  const items = await getCollection('events', ({ data }) => !data.draft);
  const now = Date.now();
  const end = (e: Event) => (e.data.endDate ?? e.data.startDate).getTime() + 24 * 60 * 60 * 1000;
  const upcoming = items
    .filter((e) => end(e) >= now && e.data.status !== 'completed' && e.data.status !== 'cancelled')
    .sort((a, b) => a.data.startDate.getTime() - b.data.startDate.getTime());
  const past = items
    .filter((e) => !upcoming.includes(e))
    .sort((a, b) => b.data.startDate.getTime() - a.data.startDate.getTime());
  return { upcoming, past, all: items };
}

/** Resolve "collection/id" strings in `relatedContent` to real entries (missing ones are skipped). */
export async function resolveRelated(refs: string[]) {
  const out: { collection: CollectionKey; entry: CollectionEntry<CollectionKey> }[] = [];
  for (const ref of refs) {
    const [collection, id] = ref.split('/') as [CollectionKey, string];
    const entry = await getEntry(collection, id);
    if (entry && !entry.data.draft) out.push({ collection, entry });
  }
  return out;
}

export async function resolveProducts(refs: { id: string }[]) {
  const out: Skill[] = [];
  for (const ref of refs) {
    const entry = await getEntry('skills', ref.id);
    if (entry && !entry.data.draft) out.push(entry);
  }
  return out;
}

/** Reading time in minutes (~200 words/min for Indonesian prose). */
export function readingTime(body: string | undefined, override?: number): number {
  if (override) return override;
  const words = (body ?? '').replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const dateFmt = new Intl.DateTimeFormat(site.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const dateShortFmt = new Intl.DateTimeFormat(site.locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
export const formatDate = (d: Date) => dateFmt.format(d);
export const formatDateShort = (d: Date) => dateShortFmt.format(d);

export function formatPrice(price: { amount: number | null; currency: string; label?: string }, status?: string): string {
  if (price.label) return price.label;
  if (status === 'free' || price.amount === 0) return 'Gratis';
  if (price.amount === null) return 'Harga belum diumumkan';
  return new Intl.NumberFormat(site.locale, { style: 'currency', currency: price.currency, maximumFractionDigits: 0 }).format(price.amount);
}

export const urlFor = (collection: CollectionKey, id: string) => `/${collection}/${id}/`;

/** Placeholder thumbnail per collection when an entry has none. */
export const placeholderFor = (collection: CollectionKey) => `/images/placeholders/${collection}.svg`;

export const isExternal = (href: string) => /^https?:\/\//.test(href);
