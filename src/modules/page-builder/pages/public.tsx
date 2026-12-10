import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getContentLocale } from '@/features/setting/apis/get-content-locale';
import { getPublicPage } from '@/modules/page-builder/ui/apis/page.api';
import { PageRenderer } from '@/modules/page-builder/ui/components/page-renderer';

type TProps = { params: Promise<{ slug: string }> };

// Shared by the metadata and the page, so one visit asks the API once
const loadPage = cache(async (slug: string) => getPublicPage(slug, await getContentLocale()));

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
	const page = await loadPage((await params).slug);
	if (!page) return {};

	return { title: page.title, description: page.seo_description ?? undefined, alternates: { canonical: `/${page.slug}` } };
}

export default async function PublicPage({ params }: TProps) {
	const page = await loadPage((await params).slug);

	if (!page) notFound();
	// The home page has one address
	if (page.is_home) redirect('/');

	return <PageRenderer document={page.document} data={page.blocks} />;
}
