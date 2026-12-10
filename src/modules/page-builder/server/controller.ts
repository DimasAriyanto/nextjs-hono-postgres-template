import { Context } from 'hono';
import { response, getPaginationParams } from '@/server/http/response';
import { NotFoundError } from '@/server/errors';
import { createPageSchema, savePageDocumentSchema, updatePageSchema } from '../contracts';
import { pageService } from './service';

const userId = (c: Context) => (c.get('user') as { auid: string }).auid;
const pageId = (c: Context) => c.req.param('id') as string;

// The validators in routes.ts have already rejected bad input; parsing again drops unknown keys,
// which would otherwise be stored inside the document
const body = async <T>(c: Context, schema: { parse: (value: unknown) => T }) => schema.parse(await c.req.json());

export const pagesController = {
	async index(c: Context) {
		const { page, limit, search } = getPaginationParams(c);
		const result = await pageService.getAllPages({ page, limit, search });

		return response.paginated(c, result.data, {
			page: result.meta.page,
			limit: result.meta.limit,
			total: result.meta.total,
			totalPages: result.meta.pages,
		}, 'OK');
	},

	async show(c: Context) {
		return response.ok(c, await pageService.getPageById(pageId(c)));
	},

	async create(c: Context) {
		const data = await body(c, createPageSchema);

		return response.created(c, await pageService.createPage({ ...data, created_by: userId(c) }), 'Page created');
	},

	async update(c: Context) {
		const data = await body(c, updatePageSchema);

		return response.ok(c, await pageService.updatePage(pageId(c), { ...data, updated_by: userId(c) }), 'Page updated');
	},

	async saveDocument(c: Context) {
		const data = await body(c, savePageDocumentSchema);

		return response.ok(c, await pageService.saveDocument(pageId(c), { ...data, updated_by: userId(c) }), 'Page saved');
	},

	async publish(c: Context) {
		return response.ok(c, await pageService.publish(pageId(c), userId(c)), 'Page published');
	},

	async unpublish(c: Context) {
		return response.ok(c, await pageService.unpublish(pageId(c), userId(c)), 'Page unpublished');
	},

	async delete(c: Context) {
		await pageService.deletePage(pageId(c));

		return response.success(c, 'Page deleted');
	},

	// ---------- public ----------

	/** Answers `null` rather than 404: a site without a home page is a normal state */
	async publicHome(c: Context) {
		return response.ok(c, await pageService.getPublicPage({ home: true }, c.req.query('locale')));
	},

	async publicShow(c: Context) {
		const page = await pageService.getPublicPage({ slug: c.req.param('slug') as string }, c.req.query('locale'));
		if (!page) throw new NotFoundError('Page');

		return response.ok(c, page);
	},
};
