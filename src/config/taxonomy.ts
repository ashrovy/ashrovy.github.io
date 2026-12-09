/**
 * Shared vocabularies (enums) used by the content schemas and the UI.
 * To add a new category / platform / status, add it HERE first — the
 * schemas in src/content.config.ts and every filter read from these lists.
 */

export const INSIGHT_CATEGORIES = {
  'ai-in-action': 'AI in Action',
  'work-system-automation': 'Work System & Automation',
  'case-study-story': 'Case Study & Story',
  'tools-setup': 'Tools & Setup',
  'experiment-failure': 'Experiment & Failure',
} as const;
export type InsightCategory = keyof typeof INSIGHT_CATEGORIES;

export const PLATFORMS = {
  blog: 'Blog',
  instagram: 'Instagram',
  threads: 'Threads',
  tiktok: 'TikTok',
  x: 'X',
  youtube: 'YouTube',
} as const;
export type Platform = keyof typeof PLATFORMS;

/** Platforms a post can be distributed to (everything except the website itself). */
export const DISTRIBUTION_PLATFORMS = ['instagram', 'threads', 'tiktok', 'x', 'youtube'] as const;

export const SKILL_STATUS = {
  available: 'Available',
  'coming-soon': 'Coming Soon',
  free: 'Free',
  beta: 'Beta',
} as const;
export type SkillStatus = keyof typeof SKILL_STATUS;

export const SKILL_CATEGORIES = {
  'content-automation': 'Content Automation',
  'research': 'Research',
  'productivity': 'Productivity',
  'marketing': 'Marketing',
  'business-ops': 'Business Ops',
} as const;
export type SkillCategory = keyof typeof SKILL_CATEGORIES;

export const EVENT_TYPES = {
  workshop: 'Workshop',
  kopdar: 'Kopdar AI',
  webinar: 'Webinar',
} as const;

export const EVENT_STATUS = {
  scheduled: 'Pendaftaran dibuka',
  'sold-out': 'Kuota penuh',
  cancelled: 'Dibatalkan',
  completed: 'Selesai',
} as const;

export const LEARNING_TRACKS = {
  'ai-discovery': '01 — AI Discovery',
  'ai-practical-workshop': '02 — AI Practical Workshop',
  'ai-system-builder': '03 — AI System Builder',
} as const;

export const TUTORIAL_DIFFICULTY = {
  beginner: 'Pemula',
  intermediate: 'Menengah',
  advanced: 'Lanjutan',
} as const;

export const keys = <T extends Record<string, string>>(o: T) =>
  Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
