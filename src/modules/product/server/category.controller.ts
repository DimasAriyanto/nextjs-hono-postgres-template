import { Context } from 'hono';
import { productCategoryService } from './category.service';
import { response } from '@/server/http/response';

export const productCategoriesController = {
	/**
	 * GET /product-categories
	 * Get all product-categories
	 */
	async index(c: Context) {
		return response.ok(c, await productCategoryService.getAllCategories());
	},

	/**
	 * GET /product-categories/:id
	 */
	async show(c: Context) {
		const id = c.req.param('id') as string;

		return response.ok(c, await productCategoryService.getCategoryById(id));
	},

	/**
	 * POST /product-categories
	 */
	async create(c: Context) {
		const body = await c.req.json();
		const payload = c.get('user') as { auid: string };

		const category = await productCategoryService.createCategory({ ...body, created_by: payload.auid });

		return response.created(c, category, 'Category created successfully');
	},

	/**
	 * PUT /product-categories/:id
	 */
	async update(c: Context) {
		const id = c.req.param('id') as string;
		const body = await c.req.json();
		const payload = c.get('user') as { auid: string };

		const category = await productCategoryService.updateCategory(id, { ...body, updated_by: payload.auid });

		return response.ok(c, category, 'Category updated successfully');
	},

	/**
	 * DELETE /product-categories/:id
	 */
	async delete(c: Context) {
		const id = c.req.param('id') as string;
		await productCategoryService.deleteCategory(id);

		return response.success(c, 'Category deleted successfully');
	},
};
