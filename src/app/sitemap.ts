import type { MetadataRoute } from 'next';
import { MODULE_SITEMAPS } from '@/modules/_generated/sitemap';

// Fetches from the app's own API, which isn't reachable during `next build` —
// force this to render at request time instead of being prerendered at build time.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

	const moduleEntries = (await Promise.all(MODULE_SITEMAPS.map((entries) => entries(appUrl)))).flat();

	const entries: MetadataRoute.Sitemap = [
		{
			url: appUrl,
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 1,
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
		...moduleEntries,
	];

	// A module may list an address the core lists too
	return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
