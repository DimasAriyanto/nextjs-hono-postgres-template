import { Context } from 'hono';
import { response, getPaginationParams } from '@/server/http/response';
import { PAYMENT_METHODS } from '../contracts';
import { paymentService } from './service';

const userId = (c: Context) => (c.get('user') as { auid: string }).auid;

export const paymentsController = {
	/**
	 * GET /payments
	 * Get payments with pagination, search and method filter
	 */
	async index(c: Context) {
		const { page, limit, search } = getPaginationParams(c);
		const method = PAYMENT_METHODS.find((value) => value === c.req.query('method'));

		const result = await paymentService.getAllPayments({ page, limit, search, method });

		return response.paginated(c, result.data, {
			page: result.meta.page,
			limit: result.meta.limit,
			total: result.meta.total,
			totalPages: result.meta.pages,
		}, 'OK');
	},

	/** GET /payments/summary — figures for the dashboard */
	async summary(c: Context) {
		return response.ok(c, await paymentService.getSummary());
	},

	/** GET /payments/lookup/invoices */
	async payableInvoices(c: Context) {
		return response.ok(c, await paymentService.getPayableInvoices());
	},

	/** GET /payments/:id — includes the invoice's current standing */
	async show(c: Context) {
		return response.ok(c, await paymentService.getPaymentById(c.req.param('id') as string));
	},

	/** POST /payments */
	async create(c: Context) {
		const body = await c.req.json();
		const payment = await paymentService.recordPayment({ ...body, created_by: userId(c) });

		return response.created(c, payment, 'Payment recorded successfully');
	},

	/** POST /payments/:id/void */
	async void(c: Context) {
		const { reason } = await c.req.json();
		const payment = await paymentService.voidPayment(c.req.param('id') as string, reason, userId(c));

		return response.ok(c, payment, 'Payment voided successfully');
	},
};
