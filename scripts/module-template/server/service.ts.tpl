import { ConflictError, NotFoundError } from '@/server/errors';
import { isForeignKeyViolation } from '@/server/utils/db-errors';
import { blankToNull } from '@/libs/string';
import type { TCreate__Pascal__Request, TUpdate__Pascal__Request } from '../contracts';
import { __camel__Repository } from './repository';

export const __camel__Service = {
	async getAll({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string }) {
		const [data, total] = await Promise.all([__camel__Repository.findAll({ page, limit, search }), __camel__Repository.count(search)]);

		return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
	},

	async getById(id: string) {
		const row = await __camel__Repository.findById(id);
		if (!row) throw new NotFoundError('__Title__');

		return row;
	},

	create(data: TCreate__Pascal__Request & { created_by?: string }) {
		return __camel__Repository.create({ ...data, description: blankToNull(data.description), updated_by: data.created_by });
	},

	async update(id: string, data: TUpdate__Pascal__Request & { updated_by?: string }) {
		await this.getById(id);

		return __camel__Repository.update(id, {
			...data,
			description: data.description === undefined ? undefined : blankToNull(data.description),
		});
	},

	async remove(id: string) {
		await this.getById(id);
		await __camel__Repository.delete(id).catch((error) => {
			if (isForeignKeyViolation(error)) throw new ConflictError('__Title__ is used by other records. Deactivate it instead.');
			throw error;
		});
	},
};
