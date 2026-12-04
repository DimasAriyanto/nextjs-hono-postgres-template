import { Context } from 'hono';
import { customerService } from '@/server/services';
import { response, getPaginationParams } from '@/server/http/response';

export const customersController = {
	/**
	 * GET /customers
	 * Get customers with pagination and search
	 */
	async index(c: Context) {
		const { page, limit, search } = getPaginationParams(c);

		const result = await customerService.getAllCustomers({ page, limit, search });

		return response.paginated(c, result.data, {
			page: result.meta.page,
			limit: result.meta.limit,
			total: result.meta.total,
			totalPages: result.meta.pages,
		}, 'OK');
	},

	/**
	 * GET /customers/:id
	 */
	async show(c: Context) {
		const id = c.req.param('id') as string;

		return response.ok(c, await customerService.getCustomerById(id));
	},

	/**
	 * POST /customers
	 */
	async create(c: Context) {
		const body = await c.req.json();
		const payload = c.get('user') as { auid: string };

		const customer = await customerService.createCustomer({ ...body, created_by: payload.auid });

		return response.created(c, customer, 'Customer created successfully');
	},

	/**
	 * PUT /customers/:id
	 */
	async update(c: Context) {
		const id = c.req.param('id') as string;
		const body = await c.req.json();
		const payload = c.get('user') as { auid: string };

		const customer = await customerService.updateCustomer(id, { ...body, updated_by: payload.auid });

		return response.ok(c, customer, 'Customer updated successfully');
	},

	/**
	 * DELETE /customers/:id
	 */
	async delete(c: Context) {
		const id = c.req.param('id') as string;
		await customerService.deleteCustomer(id);

		return response.success(c, 'Customer deleted successfully');
	},
};
