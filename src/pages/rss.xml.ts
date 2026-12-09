import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getInsights } from '@/lib/content';
import { site } from '@/config/site';
import { INSIGHT_CATEGORIES } from '@/config/taxonomy';

export async function GET(context: APIContext) {
  const insights = await getInsights();
  return rss({
    title: `${site.brand} — Insights & Experiments`,
    description: site.description,
    site: context.site ?? site.url,
    items: insights.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: `/insights/${post.id}/`,
      categories: [INSIGHT_CATEGORIES[post.data.category], ...post.data.tags],
      author: site.name,
    })),
    customData: `<language>${site.lang}</language>`,
  });
}
