import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getChosenLocale } from '@/features/setting/apis/get-chosen-locale';
import { getPublicPage } from '@/modules/page-builder/ui/apis/page.api';
import { toMetadata } from '@/modules/page-builder/ui/seo-metadata';
import { PageRenderer } from '@/modules/page-builder/ui/components/page-renderer';

type TProps = { params: Promise<{ slug: string }> };

// Shared by the metadata and the page, so one visit asks the API once
const loadPage = cache(async (slug: string) => getPublicPage(slug, await getChosenLocale()));

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
	const page = await loadPage((await params).slug);
	if (!page) return {};

	return toMetadata(page, `/${page.slug}`);
}

export default async function PublicPage({ params }: TProps) {
	const { slug } = await params;
	const page = await loadPage(slug);

	if (!page) notFound();
	// The home page has one address
	if (page.is_home) redirect('/');
	// The version in the visitor's language lives elsewhere
	if (page.slug !== slug) redirect(`/${page.slug}`);

	return <PageRenderer document={page.document} data={page.blocks} />;
}
