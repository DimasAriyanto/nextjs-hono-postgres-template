import { isDeepStrictEqual } from 'node:util';
import { ConflictError, NotFoundError } from '@/server/errors';
import { db } from '@/server/databases/client';
import { DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import { sanitizeHtml } from '@/libs/sanitize-html';
import { blankToNull, slugify } from '@/libs/string';
import { slugSchema, type TCreatePageRequest, type TPageDocument, type TSavePageDocumentRequest, type TUpdatePageRequest } from '../contracts';
import { pageRepository } from './repository';
import type { TSelectPage } from './schema';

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

function resolveSlug(slug: string | undefined, title: string) {
	if (slug) return slug;

	const parsed = slugSchema.safeParse(slugify(title).replace(/_/g, '-').slice(0, 120).replace(/-+$/, ''));
	if (!parsed.success) {
		throw new ConflictError('Cannot make an address from this title, please type one');
	}

	return parsed.data;
}

class PageService {
	async getAllPages({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string }) {
		const [pages, total] = await Promise.all([pageRepository.findAll({ page, limit, search }), pageRepository.count(search)]);

		return { data: pages, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
	}

	async getPageById(id: string) {
		return this.present(await this.findOrFail(id));
	}

	async createPage(data: TCreatePageRequest & { document?: TPageDocument; created_by?: string }) {
		const slug = resolveSlug(data.slug, data.title);
		await this.assertSlugAvailable(data.locale, slug);

		const page = await db.transaction(async (tx) => {
			if (data.is_home) await pageRepository.clearHome(data.locale, null, tx);

			return pageRepository.create(
				{
					locale: data.locale,
					title: data.title,
					slug,
					is_home: data.is_home,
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

	/** Title and description reach visitors on the next publish; address and home flag at once */
	async updatePage(id: string, data: TUpdatePageRequest & { updated_by?: string }) {
		const current = await this.findOrFail(id);
		const locale = data.locale ?? current.locale;
		const slug = data.slug === undefined ? current.slug : resolveSlug(data.slug, data.title ?? current.title);
		const isHome = data.is_home ?? current.is_home;
		await this.assertSlugAvailable(locale, slug, id);

		const page = await db.transaction(async (tx) => {
			if (isHome) await pageRepository.clearHome(locale, id, tx);

			return pageRepository.update(
				id,
				{
					locale,
					slug,
					is_home: isHome,
					title: data.title,
					seo_description: blankToNull(data.seo_description),
					updated_by: data.updated_by,
				},
				tx,
			);
		});

		return this.present(page);
	}

	async saveDocument(id: string, data: TSavePageDocumentRequest & { updated_by?: string }) {
		const page = await db.transaction(async (tx) => {
			const current = await pageRepository.lockById(id, tx);
			if (!current) throw new NotFoundError('Page');
			if (current.revision !== data.revision) {
				throw new ConflictError('This page was changed somewhere else. Reload it before saving.');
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
		const page = await db.transaction(async (tx) => {
			const current = await pageRepository.lockById(id, tx);
			if (!current) throw new NotFoundError('Page');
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
		await this.findOrFail(id);

		return this.present(await pageRepository.update(id, { status: 'draft', updated_by: userId }));
	}

	async deletePage(id: string) {
		await this.findOrFail(id);
		await pageRepository.delete(id);
	}

	/** `null` when nothing is published at that address */
	async getPublicPage(target: { slug: string } | { home: true }, locale?: string) {
		const pages = await pageRepository.findPublished(target);

		// The visitor's language, else the default one, else whatever exists
		return (
			pages.find((page) => page.locale === locale) ?? pages.find((page) => page.locale === DEFAULT_CONTENT_LOCALE) ?? pages[0] ?? null
		);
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
		if (!page) throw new NotFoundError('Page');

		return page;
	}

	private async assertSlugAvailable(locale: string, slug: string, excludeId?: string) {
		const existing = await pageRepository.findBySlug(locale, slug);
		if (existing && existing.id !== excludeId) {
			throw new ConflictError('Another page already uses this address');
		}
	}
}

export const pageService = new PageService();
