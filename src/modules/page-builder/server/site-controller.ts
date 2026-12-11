import { Context } from 'hono';
import { response } from '@/server/http/response';
import {
	createMenuGroupSchema,
	informationSchema,
	menuReferenceQuerySchema,
	saveMenuItemsSchema,
	translateMenuGroupSchema,
	saveSeoSchema,
	themeSchema,
	updateMenuGroupSchema,
} from '../site-contracts';
import { menuService, seoService, siteService, siteSettingService } from './site-service';

const userId = (c: Context) => (c.get('user') as { auid: string }).auid;
const paramId = (c: Context) => c.req.param('id') as string;
// Parsing again drops unknown keys, as in the other controllers
const body = async <T>(c: Context, schema: { parse: (value: unknown) => T }) => schema.parse(await c.req.json());

export const menusController = {
	async index(c: Context) {
		return response.ok(c, await menuService.getAll());
	},

	async references(c: Context) {
		const { type, locale } = menuReferenceQuerySchema.parse(c.req.query());

		return response.ok(c, await menuService.references(type, locale));
	},

	async show(c: Context) {
		return response.ok(c, await menuService.getById(paramId(c)));
	},

	async create(c: Context) {
		return response.created(c, await menuService.create({ ...(await body(c, createMenuGroupSchema)), created_by: userId(c) }), 'Menu group created');
	},

	async update(c: Context) {
		return response.ok(c, await menuService.update(paramId(c), { ...(await body(c, updateMenuGroupSchema)), updated_by: userId(c) }), 'Menu group updated');
	},

	async saveItems(c: Context) {
		return response.ok(c, await menuService.saveItems(paramId(c), await body(c, saveMenuItemsSchema), userId(c)), 'Menu saved');
	},

	async translate(c: Context) {
		const { locale } = await body(c, translateMenuGroupSchema);

		return response.created(c, await menuService.createTranslation(paramId(c), locale, userId(c)), 'Menu group created');
	},

	async delete(c: Context) {
		await menuService.remove(paramId(c));

		return response.success(c, 'Menu group deleted');
	},
};

export const seoController = {
	async index(c: Context) {
		return response.ok(c, await seoService.getAll());
	},

	async save(c: Context) {
		return response.ok(c, await seoService.save(await body(c, saveSeoSchema), userId(c)), 'SEO settings saved');
	},

	async delete(c: Context) {
		await seoService.remove(paramId(c));

		return response.success(c, 'SEO settings deleted');
	},
};

export const siteController = {
	async publicChrome(c: Context) {
		return response.ok(c, await siteService.chrome(c.req.query('locale')));
	},

	async sitemap(c: Context) {
		return response.ok(c, await siteService.sitemap());
	},

	async theme(c: Context) {
		return response.ok(c, await siteSettingService.theme());
	},

	async saveTheme(c: Context) {
		return response.ok(c, await siteSettingService.saveTheme(await body(c, themeSchema), userId(c)), 'Theme saved');
	},

	async information(c: Context) {
		return response.ok(c, await siteSettingService.information());
	},

	async saveInformation(c: Context) {
		return response.ok(c, await siteSettingService.saveInformation(await body(c, informationSchema), userId(c)), 'Information saved');
	},
};
