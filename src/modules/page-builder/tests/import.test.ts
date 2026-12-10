import assert from 'node:assert/strict';
import { test } from 'node:test';
import { importLegacy } from '@/modules/page-builder/server/import-legacy';
import { db } from '@/server/databases/client';
import { AppSettingsTable, ArticleCategoriesTable, ArticlesTable, FaqsTable, GalleriesTable } from '@/server/databases/schemas';
import { call, ok } from '../../../../tests/helpers';

test('old content is copied once, and a dry run writes nothing', async () => {
	const [news] = await db.insert(ArticleCategoriesTable).values({ name: 'Kabar Lama', slug: 'kabar-lama' }).returning();
	await db.insert(ArticlesTable).values([
		{
			title: 'Artikel Terbit',
			slug: 'artikel_terbit',
			content: '<p>Isi <strong>tebal</strong></p><script>alert(1)</script>',
			category_id: news.id,
			status: 'published',
			published_at: '2025-03-04 05:06:07',
			tags: ['lama'],
		},
		{ title: 'Artikel Draft', slug: 'artikel-draft', content: '<p>Belum</p>' },
	]);
	await db.insert(GalleriesTable).values({ url: '/uploads/galleries/a.jpg', path: 'galleries/a.jpg', filename: 'a.jpg', size: 5, mime_type: 'image/jpeg' });
	await db.insert(FaqsTable).values({ question: 'Apa ini?', answer: 'Contoh', locale: 'id' });

	for (const key of ['about_content', 'privacy_policy', 'terms_of_service']) {
		await db.insert(AppSettingsTable).values({ key, locale: 'id', value: '<p>Teks lama</p>' });
	}

	const pagesBefore = (await ok('GET', '/pages')).length;
	const preview = await importLegacy({ dryRun: true });
	assert.ok(preview.created.length > 0);
	assert.equal((await ok('GET', '/pages')).length, pagesBefore);

	const report = await importLegacy();
	assert.deepEqual(report.created, preview.created);

	const listing = (await call('GET', '/posts/public?locale=id')).data.posts;
	const slugs = listing.map((post: { slug: string }) => post.slug);
	assert.deepEqual(slugs, ['artikel-terbit']);

	const post = (await call('GET', '/posts/public/slug/artikel-terbit?locale=id')).data;
	assert.equal(post.category.name, 'Kabar Lama');
	assert.ok(post.published_at.startsWith('2025-03-04'));
	const html = post.document.sections[0].columns[0].elements[0].content.html;
	assert.ok(html.includes('<strong>tebal</strong>') && !html.includes('script'));

	for (const slug of ['about', 'privacy-policy', 'terms-of-service', 'faq']) {
		assert.equal((await call('GET', `/pages/public/slug/${slug}?locale=id`)).status, 200, slug);
	}
	assert.equal((await ok('GET', '/albums'))[0].items[0].url, '/uploads/galleries/a.jpg');

	const again = await importLegacy();
	assert.deepEqual(again.created, []);
});
