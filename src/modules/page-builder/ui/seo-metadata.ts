import type { Metadata } from 'next';
import type { TSeoFields } from '@/modules/page-builder/site-contracts';

type TContent = { title: string; seo_description: string | null; seo: TSeoFields | null };

/** The metadata of a page or post: its SEO settings where filled, its own words otherwise */
export function toMetadata({ title, seo_description, seo }: TContent, path: string, image?: string | null): Metadata {
	const shownTitle = seo?.meta_title || title;
	const description = seo?.meta_description || seo_description || undefined;
	const images = image ? [image] : undefined;

	return {
		title: shownTitle,
		description,
		keywords: seo?.keywords || undefined,
		alternates: { canonical: seo?.canonical_url || path },
		robots: seo && (!seo.indexable || !seo.followable) ? { index: seo.indexable, follow: seo.followable } : undefined,
		openGraph: { type: 'article', url: path, title: seo?.og_title || shownTitle, description: seo?.og_description || description, images },
		twitter: {
			card: image ? 'summary_large_image' : 'summary',
			title: seo?.twitter_title || shownTitle,
			description: seo?.twitter_description || description,
			images,
		},
	};
}
