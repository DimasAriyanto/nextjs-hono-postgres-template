import type { Context } from 'hono';
import { getPaginationParams, response } from '@/server/http/response';
import { create__Pascal__Schema, update__Pascal__Schema } from '../contracts';
import { __camel__Service } from './service';

const userId = (c: Context) => (c.get('user') as { auid: string }).auid;
const id = (c: Context) => c.req.param('id') as string;

export const __camels__Controller = {
	async index(c: Context) {
		const { data, meta } = await __camel__Service.getAll(getPaginationParams(c));

		return response.paginated(c, data, meta, 'OK');
	},

	async show(c: Context) {
		return response.ok(c, await __camel__Service.getById(id(c)));
	},

	async create(c: Context) {
		// Parsing again drops keys the schema does not know
		const body = create__Pascal__Schema.parse(await c.req.json());

		return response.created(c, await __camel__Service.create({ ...body, created_by: userId(c) }), '__Title__ created');
	},

	async update(c: Context) {
		const body = update__Pascal__Schema.parse(await c.req.json());

		return response.ok(c, await __camel__Service.update(id(c), { ...body, updated_by: userId(c) }), '__Title__ updated');
	},

	async delete(c: Context) {
		await __camel__Service.remove(id(c));

		return response.success(c, '__Title__ deleted');
	},
};
