import type { Metadata } from 'next';
import Link from 'next/link';
import { getContentLocale } from '@/features/setting/apis/get-content-locale';
import { getPublicPosts } from '@/modules/page-builder/ui/apis/content.api';
import { PostCards } from '@/modules/page-builder/ui/components/render/content';
import { PublicShell } from '@/modules/page-builder/ui/components/site/public-shell';

type TProps = { searchParams: Promise<{ category?: string; page?: string }> };

export async function generateMetadata(): Promise<Metadata> {
	return { title: (await getContentLocale()) === 'en' ? 'News' : 'Berita', alternates: { canonical: '/posts' } };
}

export default async function PublicPostsPage({ searchParams }: TProps) {
	const locale = await getContentLocale();
	const { category, page } = await searchParams;
	const current = Math.max(1, Number(page) || 1);
	const listing = await getPublicPosts({ locale, category, page: current });
	const en = locale === 'en';
	const href = (target: number) => ({ pathname: '/posts', query: { ...(category && { category }), page: target } });

	return (
		<PublicShell title={listing.category ?? (en ? 'News' : 'Berita')}>
			{category && (
				<Link href="/posts" className="mb-6 inline-block text-sm underline">
					{en ? 'All news' : 'Semua berita'}
				</Link>
			)}
			{listing.posts.length > 0 ? (
				<PostCards posts={listing.posts} />
			) : (
				<p className="text-muted-foreground py-12 text-center">{en ? 'There is nothing to read yet.' : 'Belum ada berita.'}</p>
			)}
			{listing.pages > 1 && (
				<nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4 text-sm">
					{current > 1 && <Link href={href(current - 1)} className="underline">{en ? 'Previous' : 'Sebelumnya'}</Link>}
					<span className="text-muted-foreground">{current} / {listing.pages}</span>
					{current < listing.pages && <Link href={href(current + 1)} className="underline">{en ? 'Next' : 'Berikutnya'}</Link>}
				</nav>
			)}
		</PublicShell>
	);
}
