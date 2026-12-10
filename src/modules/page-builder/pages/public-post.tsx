import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContentLocale } from '@/features/setting/apis/get-content-locale';
import { getPublicPost } from '@/modules/page-builder/ui/apis/page.api';
import { PageRenderer } from '@/modules/page-builder/ui/components/page-renderer';
import { formatDay, PostCards } from '@/modules/page-builder/ui/components/render/content';

type TProps = { params: Promise<{ slug: string }> };

// Shared by the metadata and the page, so one visit asks the API once
const loadPost = cache(async (slug: string) => getPublicPost(slug, await getContentLocale()));

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
	const post = await loadPost((await params).slug);
	if (!post) return {};

	return {
		title: post.title,
		description: post.seo_description ?? undefined,
		alternates: { canonical: `/posts/${post.slug}` },
		openGraph: { type: 'article', title: post.title, images: post.cover_url ? [post.cover_url] : undefined },
	};
}

export default async function PublicPostPage({ params }: TProps) {
	const post = await loadPost((await params).slug);
	if (!post) notFound();

	const en = post.locale === 'en';

	return (
		<article>
			<header className="mx-auto w-full max-w-3xl px-4 pt-12 text-center">
				<p className="text-muted-foreground text-sm">
					{post.category && (
						<>
							<Link href={{ pathname: '/posts', query: { category: post.category.slug } }} className="hover:underline">
								{post.category.name}
							</Link>
							{' · '}
						</>
					)}
					{post.published_at && formatDay(post.published_at, post.locale)}
				</p>
				<h1 className="mt-2 text-3xl font-bold sm:text-4xl">{post.title}</h1>
				{post.cover_url && (
					// eslint-disable-next-line @next/next/no-img-element -- the file may live on any storage host
					<img src={post.cover_url} alt="" className="mt-8 aspect-video w-full rounded-lg object-cover" />
				)}
			</header>

			<PageRenderer document={post.document} data={post.blocks} />

			{post.related.length > 0 && (
				<aside className="@container mx-auto w-full max-w-7xl border-t px-4 py-12">
					<h2 className="mb-6 text-xl font-semibold">{en ? 'Related news' : 'Berita terkait'}</h2>
					<PostCards posts={post.related} />
				</aside>
			)}
		</article>
	);
}
