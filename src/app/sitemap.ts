import type { MetadataRoute } from 'next';
import { getPublicArticles } from '@/features/article/apis/article.api';
import { MODULE_SITEMAPS } from '@/modules/_generated/sitemap';

// Fetches from the app's own API, which isn't reachable during `next build` —
// force this to render at request time instead of being prerendered at build time.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

	const { data: articles } = await getPublicArticles({ page: 1, limit: 100 });

	const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
		url: `${appUrl}/articles/${article.slug}`,
		lastModified: article.published_at ?? article.updated_at,
		changeFrequency: 'monthly',
		priority: 0.7,
	}));

	const moduleEntries = (await Promise.all(MODULE_SITEMAPS.map((entries) => entries(appUrl)))).flat();

	return [
		{
			url: appUrl,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 1,
		},
		{
			url: `${appUrl}/articles`,
			lastModified: new Date(),
			changeFrequency: 'weekly',
			priority: 0.8,
		},
		{
			url: `${appUrl}/about`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.6,
		},
		{
			url: `${appUrl}/contact`,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 0.6,
		},
		{
			url: `${appUrl}/terms-of-service`,
			lastModified: new Date(),
			changeFrequency: 'yearly',
			priority: 0.3,
		},
		{
			url: `${appUrl}/privacy-policy`,
			lastModified: new Date(),
			changeFrequency: 'yearly',
			priority: 0.3,
		},
		...articleEntries,
		...moduleEntries,
	];
}
