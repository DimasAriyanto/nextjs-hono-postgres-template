import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addColumn, addSection, createElement, createSection, duplicateNode, findNode, moveNode, removeNode, updateColumn } from '@/modules/page-builder/ui/document';
import { pageDocumentSchema, type TPageDocument } from '@/modules/page-builder/contracts';
import { videoSource } from '@/modules/page-builder/ui/video';
import { call, createUser, fails, ok } from '../../../../tests/helpers';

const section = (...elements: unknown[]) => ({
	id: `s-${Math.random()}`,
	settings: { background: 'none', padding: 'md', width: 'contained' },
	columns: [{ id: `c-${Math.random()}`, width: { desktop: 12, tablet: 12, mobile: 12 }, elements }],
});
const element = (type: string, content: object) => ({ id: `e-${Math.random()}`, type, settings: { align: 'left' }, content });
const heading = (text: string) => section(element('heading', { text, level: 1 }));
const create = (title: string, extra: object = {}) => ok('POST', '/pages', { title, locale: 'id', is_home: false, ...extra });
const save = (page: { id: string; revision: number }, ...sections: unknown[]) =>
	ok('PUT', `/pages/${page.id}/document`, { revision: page.revision, document: { sections } });
const publicHome = async (locale = 'id') => (await call('GET', `/pages/public/home?locale=${locale}`)).data;
const headingText = (page: { document: TPageDocument }) =>
	(page.document.sections[0].columns[0].elements[0].content as { text: string }).text;

test('there is no home page until one is published', async () => {
	assert.equal(await publicHome(), null);

	let home = await create('Beranda', { is_home: true });
	assert.equal(home.slug, 'beranda');
	assert.equal(await publicHome(), null);
	await fails('POST', `/pages/${home.id}/publish`, undefined, 400, /at least one section/);

	home = await save(home, heading('Versi 1'));
	assert.equal(await publicHome(), null);

	await ok('POST', `/pages/${home.id}/publish`);
	assert.equal(headingText(await publicHome()), 'Versi 1');
});

test('visitors keep seeing the published copy while the draft changes', async () => {
	let home = (await ok('GET', '/pages?search=beranda'))[0];
	home = await ok('GET', `/pages/${home.id}`);
	assert.equal(home.has_unpublished_changes, false);

	home = await save(home, heading('Versi 2'));
	assert.equal(home.has_unpublished_changes, true);
	assert.equal(headingText(await publicHome()), 'Versi 1');

	home = await ok('POST', `/pages/${home.id}/publish`);
	assert.equal(home.has_unpublished_changes, false);
	assert.equal(headingText(await publicHome()), 'Versi 2');

	await ok('POST', `/pages/${home.id}/unpublish`);
	assert.equal(await publicHome(), null);
	await ok('POST', `/pages/${home.id}/publish`);
});

test('a stale editor cannot overwrite a newer save', async () => {
	const page = await create('Bentrok');
	await save(page, heading('pertama'));
	await fails('PUT', `/pages/${page.id}/document`, { revision: page.revision, document: { sections: [] } }, 400, /changed somewhere else/);
});

test('there is one home page per language, and other languages fall back to it', async () => {
	assert.equal((await publicHome('en')).locale, 'id');

	const english = await create('Home', { locale: 'en', is_home: true });
	await save(english, heading('Welcome'));
	await ok('POST', `/pages/${english.id}/publish`);
	assert.equal(headingText(await publicHome('en')), 'Welcome');
	assert.equal((await publicHome('id')).slug, 'beranda');

	const second = await create('Beranda Baru', { is_home: true });
	const homes = (await ok('GET', '/pages?limit=50')).filter((p: { is_home: boolean; locale: string }) => p.is_home && p.locale === 'id');
	assert.deepEqual(homes.map((p: { id: string }) => p.id), [second.id]);
});

test('addresses are unique per language and cannot take app routes', async () => {
	await create('Tentang Kami');
	await fails('POST', '/pages', { title: 'Tentang Kami', locale: 'id', is_home: false }, 400, /already uses/);
	await create('Tentang Kami', { locale: 'en' });
	await fails('POST', '/pages', { title: 'X', slug: 'gundala-admin', locale: 'id', is_home: false }, 400, /already used by the app/);
	await fails('POST', '/pages', { title: 'Login', locale: 'id', is_home: false }, 400, /address/);
	await fails('POST', '/pages', { title: '!!!', locale: 'id', is_home: false }, 400, /address/);

	const missing = await call('GET', '/pages/public/slug/tentang-kami');
	assert.equal(missing.status, 404);
});

test('stored content cannot run script', async () => {
	const page = await create('Aman');
	const saved = await save(page, section(element('rich-text', { html: '<p onclick="x()">halo</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>' })));
	const { html } = saved.document.sections[0].columns[0].elements[0].content;
	assert.doesNotMatch(html, /script|onclick|javascript:/);
	assert.match(html, /halo/);

	for (const url of ['javascript:alert(1)', 'data:text/html,x', '//evil.test']) {
		const bad = section(element('button', { label: 'x', url, variant: 'primary', newTab: false }));
		await fails('PUT', `/pages/${page.id}/document`, { revision: saved.revision, document: { sections: [bad] } }, 400, /./);
	}

	// Unknown keys are dropped rather than stored
	const extra = section(element('badge', { text: 'ok', html: '<script>' }));
	const again = await save(saved, extra);
	assert.deepEqual(again.document.sections[0].columns[0].elements[0].content, { text: 'ok' });
});

test('deleting a page removes it from the site', async () => {
	const page = await create('Sementara');
	await save(page, heading('x'));
	await ok('POST', `/pages/${page.id}/publish`);
	await ok('GET', '/pages/public/slug/sementara');
	await ok('DELETE', `/pages/${page.id}`);
	assert.equal((await call('GET', '/pages/public/slug/sementara')).status, 404);
});

test('permissions', async () => {
	const viewer = await createUser('page-viewer', ['menu.page.view']);
	assert.equal((await call('GET', '/pages', undefined, viewer)).status, 200);
	assert.equal((await call('POST', '/pages', { title: 'X', locale: 'id', is_home: false }, viewer)).status, 403);
});

test('editor operations keep the document valid', () => {
	const first = createSection(2);
	let document = addSection({ sections: [] }, first);
	const [left, right] = first.columns;
	const title = createElement('heading');
	document = updateColumn(document, left.id, (column) => ({ ...column, elements: [title, createElement('list')] }));

	document = moveNode(document, title.id, 1);
	assert.equal(document.sections[0].columns[0].elements[1].id, title.id);
	document = duplicateNode(document, title.id);
	document = duplicateNode(document, first.id);
	assert.equal(document.sections.length, 2);
	assert.equal(pageDocumentSchema.safeParse(document).success, true);

	document = removeNode(document, right.id);
	// The last column stays
	assert.equal(removeNode(document, left.id).sections[0].columns.length, 1);
	assert.equal(addColumn(document, first.id).sections[0].columns.length, 2);
	document = removeNode(document, title.id);
	assert.equal(findNode(document, title.id), null);
});

test('video addresses', () => {
	assert.equal(videoSource('https://youtu.be/dQw4w9WgXcQ')?.url, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
	assert.equal(videoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')?.kind, 'embed');
	assert.equal(videoSource('https://vimeo.com/123456')?.url, 'https://player.vimeo.com/video/123456');
	assert.equal(videoSource('/uploads/clip.mp4')?.kind, 'file');
	assert.equal(videoSource(''), null);
});
