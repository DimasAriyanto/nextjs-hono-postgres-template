import { isDeepStrictEqual } from 'node:util';
import { ConflictError, NotFoundError } from '@/server/errors';
import { db } from '@/server/databases/client';
import { DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import { sanitizeHtml } from '@/libs/sanitize-html';
import { blankToNull, slugify } from '@/libs/string';
import {
	baseSlugSchema,
	slugSchema,
	type TContentStatus,
	type TCreatePageRequest,
	type TCreatePostRequest,
	type TEntryType,
	type TPageDocument,
	type TPostCard,
	type TSavePageDocumentRequest,
	type TUpdatePageRequest,
	type TUpdatePostRequest,
} from '../contracts';
import { resolveBlocks, toPostCard } from './blocks';
import { categoryRepository } from './content-repository';
import { pageRepository, type TEntryFilter } from './repository';
import { resolveSeo } from './site-service';
import { seoRepository } from './site-repository';
import type { TSelectPage } from './schema';

type TCreateEntry = Partial<TCreatePageRequest> &
	Partial<TCreatePostRequest> & { title: string; locale: TCreatePageRequest['locale']; document?: TPageDocument; created_by?: string };
type TUpdateEntry = TUpdatePageRequest & TUpdatePostRequest & { updated_by?: string };

/** Rich text is the only HTML in a document; strip anything the editor cannot produce */
function sanitizeDocument(document: TPageDocument): TPageDocument {
	return {
		sections: document.sections.map((section) => ({
			...section,
			columns: section.columns.map((column) => ({
				...column,
				elements: column.elements.map((element) =>
					element.type === 'rich-text' ? { ...element, content: { html: sanitizeHtml(element.content.html) } } : element,
				),
			})),
		})),
	};
}

export function resolveSlug(slug: string | undefined, title: string, schema: typeof baseSlugSchema = slugSchema) {
	if (slug) return slug;

	const parsed = schema.safeParse(slugify(title).replace(/_/g, '-').slice(0, 120).replace(/-+$/, ''));
	if (!parsed.success) {
		throw new ConflictError('Cannot make an address from this title, please type one');
	}

	return parsed.data;
}

/** Pages and posts are the same kind of record: this serves one of the two */
class EntryService {
	constructor(
		private readonly type: TEntryType,
		private readonly noun: string,
	) {}

	async getAll({ page = 1, limit = 10, ...filter }: Omit<TEntryFilter, 'type'> & { page?: number; limit?: number }) {
		const where = { ...filter, type: this.type };
		const [rows, total] = await Promise.all([pageRepository.findAll({ ...where, page, limit }), pageRepository.count(where)]);

		return { data: rows, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
	}

	async getById(id: string) {
		return this.present(await this.findOrFail(id));
	}

	async create(data: TCreateEntry) {
		const slug = this.slug(data.slug, data.title);
		await this.assertSlugAvailable(data.locale, slug);
		await this.assertCategory(data.category_id, data.locale);
		const isHome = this.type === 'page' && !!data.is_home;

		const page = await db.transaction(async (tx) => {
			if (isHome) await pageRepository.clearHome(data.locale, null, tx);

			return pageRepository.create(
				{
					type: this.type,
					locale: data.locale,
					title: data.title,
					slug,
					is_home: isHome,
					category_id: data.category_id ?? null,
					cover_url: blankToNull(data.cover_url),
					published_at: data.published_at ?? null,
					seo_description: blankToNull(data.seo_description),
					document: sanitizeDocument(data.document ?? { sections: [] }),
					created_by: data.created_by,
					updated_by: data.created_by,
				},
				tx,
			);
		});

		return this.present(page);
	}

	/** Title and description reach visitors on the next publish; everything else at once */
	async update(id: string, data: TUpdateEntry) {
		const current = await this.findOrFail(id);
		const locale = data.locale ?? current.locale;
		const slug = data.slug === undefined ? current.slug : this.slug(data.slug, data.title ?? current.title);
		const isHome = this.type === 'page' && (data.is_home ?? current.is_home);
		await this.assertSlugAvailable(locale, slug, id);
		await this.assertCategory(data.category_id, locale);

		const page = await db.transaction(async (tx) => {
			if (isHome) await pageRepository.clearHome(locale, id, tx);

			return pageRepository.update(
				id,
				{
					locale,
					slug,
					is_home: isHome,
					title: data.title,
					category_id: data.category_id,
					cover_url: data.cover_url === undefined ? undefined : blankToNull(data.cover_url),
					published_at: data.published_at === undefined ? undefined : data.published_at,
					seo_description: data.seo_description === undefined ? undefined : blankToNull(data.seo_description),
					updated_by: data.updated_by,
				},
				tx,
			);
		});

		return data.status && data.status !== page.status ? this.setStatus(id, data.status, data.updated_by) : this.present(page);
	}

	async saveDocument(id: string, data: TSavePageDocumentRequest & { updated_by?: string }) {
		await this.findOrFail(id);

		const page = await db.transaction(async (tx) => {
			const current = await pageRepository.lockById(id, tx);
			if (!current) throw new NotFoundError(this.noun);
			if (current.revision !== data.revision) {
				throw new ConflictError(`This ${this.type} was changed somewhere else. Reload it before saving.`);
			}

			return pageRepository.update(
				id,
				{ document: sanitizeDocument(data.document), revision: current.revision + 1, updated_by: data.updated_by },
				tx,
			);
		});

		return this.present(page);
	}

	async publish(id: string, userId?: string) {
		await this.findOrFail(id);

		const page = await db.transaction(async (tx) => {
			const current = await pageRepository.lockById(id, tx);
			if (!current) throw new NotFoundError(this.noun);
			if (current.document.sections.length === 0) {
				throw new ConflictError('Add at least one section before publishing');
			}

			const version = await pageRepository.nextVersion(id, tx);
			await pageRepository.createVersion(
				{
					page_id: id,
					version,
					title: current.title,
					seo_description: current.seo_description,
					document: current.document,
					created_by: userId,
				},
				tx,
			);

			return pageRepository.update(
				id,
				{
					status: 'published',
					published_version: version,
					published_at: current.published_at ?? new Date().toISOString(),
					updated_by: userId,
				},
				tx,
			);
		});

		return this.present(page);
	}

	async unpublish(id: string, userId?: string) {
		return this.setStatus(id, 'draft', userId);
	}

	async remove(id: string) {
		await this.findOrFail(id);
		await pageRepository.delete(id);
		await seoRepository.deleteForTarget(id);
	}

	/** `null` when nothing is published at that address */
	async getPublic(target: { slug: string } | { home: true }, locale?: string) {
		const found = await this.findPublic(target, locale);
		if (!found) return null;

		const { id, title, slug, locale: language, is_home, seo_description, published_at, document } = found;
		const [blocks, seo] = await Promise.all([resolveBlocks(document, language), resolveSeo(language, this.type, id)]);

		return { title, slug, locale: language, is_home, seo_description, published_at, document, blocks, seo };
	}

	/** A post also carries what its own page shows around the content */
	async getPublicPost(slug: string, locale?: string) {
		const found = await this.findPublic({ slug }, locale);
		if (!found) return null;

		const { id, category_id, category_name, category_slug, cover_url, ...post } = found;
		const related = await pageRepository.findPublishedPosts({ locale: post.locale, category_id: category_id ?? undefined, excludeId: id, limit: 3 });

		return {
			...post,
			blocks: await resolveBlocks(post.document, post.locale),
			seo: await resolveSeo(post.locale, 'post', id),
			cover_url,
			category: category_name && category_slug ? { name: category_name, slug: category_slug } : null,
			related: related.rows.map(toPostCard),
		};
	}

	/** The visitor's language, else the default one, else whatever exists */
	private async findPublic(target: { slug: string } | { home: true }, locale?: string) {
		const rows = await pageRepository.findPublished(this.type, target);

		return rows.find((row) => row.locale === locale) ?? rows.find((row) => row.locale === DEFAULT_CONTENT_LOCALE) ?? rows[0];
	}

	private async setStatus(id: string, status: TContentStatus, userId?: string) {
		await this.findOrFail(id);
		if (status === 'published') return this.publish(id, userId);

		return this.present(await pageRepository.update(id, { status, updated_by: userId }));
	}

	private slug(slug: string | undefined, title: string) {
		// Posts live under /posts, so no address of the app can clash with theirs
		return resolveSlug(slug, title, this.type === 'post' ? baseSlugSchema : slugSchema);
	}

	private async present(page: TSelectPage) {
		const published = page.published_version ? await pageRepository.findVersion(page.id, page.published_version) : null;
		const changed =
			!published ||
			published.title !== page.title ||
			published.seo_description !== page.seo_description ||
			!isDeepStrictEqual(published.document, page.document);

		return { ...page, has_unpublished_changes: page.status !== 'published' || changed };
	}

	private async findOrFail(id: string) {
		const page = await pageRepository.findById(id);
		if (!page || page.type !== this.type) throw new NotFoundError(this.noun);

		return page;
	}

	private async assertSlugAvailable(locale: string, slug: string, excludeId?: string) {
		const existing = await pageRepository.findBySlug(this.type, locale, slug);
		if (existing && existing.id !== excludeId) {
			throw new ConflictError(`Another ${this.type} already uses this address`);
		}
	}

	private async assertCategory(id: string | null | undefined, locale: string) {
		if (!id) return;

		const category = await categoryRepository.findById(id);
		if (!category || category.locale !== locale) throw new ConflictError('Choose a category of the same language');
	}
}

export const pageService = new EntryService('page', 'Page');
export const postService = new EntryService('post', 'Post');

/** The published posts of a language, with the category they were filtered by */
export async function listPublicPosts({ locale = DEFAULT_CONTENT_LOCALE, category, page = 1, limit = 9 }: { locale?: string; category?: string; page?: number; limit?: number }) {
	const chosen = category ? await categoryRepository.findBySlug(locale, category) : undefined;
	if (category && !chosen) return { posts: [] as TPostCard[], total: 0, pages: 0, category: null };

	const { rows, total } = await pageRepository.findPublishedPosts({ locale, category_id: chosen?.id, limit, offset: (page - 1) * limit });

	return { posts: rows.map(toPostCard), total, pages: Math.ceil(total / limit), category: chosen?.name ?? null };
}
