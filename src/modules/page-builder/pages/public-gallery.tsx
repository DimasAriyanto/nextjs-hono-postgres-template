import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getChosenLocale } from '@/features/setting/apis/get-chosen-locale';
import { getPublicCollection } from '@/modules/page-builder/ui/apis/content.api';
import { AlbumPictures, formatDay } from '@/modules/page-builder/ui/components/render/content';
import { PublicShell } from '@/modules/page-builder/ui/components/site/public-shell';

type TProps = { params: Promise<{ slug: string }> };

// Shared by the metadata and the page, so one visit asks the API once
const loadCollection = cache(async (slug: string) => getPublicCollection('albums', slug, await getChosenLocale()));

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
	const item = await loadCollection((await params).slug);
	if (!item) return {};

	return { title: item.title, description: item.subtitle || undefined, alternates: { canonical: `/galleries/${item.slug}` } };
}

export default async function PublicGalleryPage({ params }: TProps) {
	const { slug } = await params;
	const item = await loadCollection(slug);
	if (!item) notFound();
	// The version in the visitor's language lives elsewhere
	if (item.slug !== slug) redirect(`/galleries/${item.slug}`);

	return (
		<PublicShell title={item.title} intro={item.subtitle}>
			{(item.activity_date || item.location) && (
				<p className="text-muted-foreground mb-6 text-sm">{[item.activity_date && formatDay(item.activity_date, item.locale), item.location].filter(Boolean).join(' · ')}</p>
			)}
			{item.description && <p className="mb-8 max-w-3xl whitespace-pre-line">{item.description}</p>}
			<AlbumPictures items={item.items} />
		</PublicShell>
	);
}
