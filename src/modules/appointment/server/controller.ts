import { z } from 'zod';
import { Context } from 'hono';
import { response, getPaginationParams } from '@/server/http/response';
import { APPOINTMENT_STATUSES, appointmentRequestSchema, resourceRequestSchema } from '../contracts';
import { appointmentService } from './service';

const userId = (c: Context) => (c.get('user') as { auid: string }).auid;
const param = (c: Context) => c.req.param('id') as string;

/** Query filters that are not valid are ignored rather than sent to the database */
const dateQuery = (c: Context) => z.iso.date().safeParse(c.req.query('date')).data;
const uuidQuery = (c: Context, name: string) => z.string().uuid().safeParse(c.req.query(name)).data;

// Parsing again strips unknown keys, so a client cannot set columns such as `status`
const appointmentBody = async (c: Context) => appointmentRequestSchema.parse(await c.req.json());
const resourceBody = async (c: Context) => resourceRequestSchema.parse(await c.req.json());

export const appointmentsController = {
	/** GET /appointments */
	async index(c: Context) {
		const { page, limit, search } = getPaginationParams(c);
		const status = APPOINTMENT_STATUSES.find((value) => value === c.req.query('status'));

		const result = await appointmentService.getAllAppointments({
			page,
			limit,
			search,
			status,
			resourceId: uuidQuery(c, 'resource_id'),
			date: dateQuery(c),
		});

		return response.paginated(c, result.data, {
			page: result.meta.page,
			limit: result.meta.limit,
			total: result.meta.total,
			totalPages: result.meta.pages,
		}, 'OK');
	},

	/** GET /appointments/schedule?date= — one day, per resource */
	async schedule(c: Context) {
		return response.ok(c, await appointmentService.getSchedule(dateQuery(c)));
	},

	/** GET /appointments/summary — figures for the dashboard */
	async summary(c: Context) {
		return response.ok(c, await appointmentService.getSummary());
	},

	/** GET /appointments/lookup/customers */
	async customerOptions(c: Context) {
		return response.ok(c, await appointmentService.getCustomerOptions());
	},

	/** GET /appointments/lookup/services */
	async serviceOptions(c: Context) {
		return response.ok(c, await appointmentService.getServiceOptions());
	},

	/** GET /appointments/:id */
	async show(c: Context) {
		return response.ok(c, await appointmentService.getAppointmentById(param(c)));
	},

	/** POST /appointments */
	async create(c: Context) {
		const appointment = await appointmentService.createAppointment({ ...(await appointmentBody(c)), created_by: userId(c) });

		return response.created(c, appointment, 'Appointment booked successfully');
	},

	/** PUT /appointments/:id */
	async update(c: Context) {
		const appointment = await appointmentService.updateAppointment(param(c), { ...(await appointmentBody(c)), updated_by: userId(c) });

		return response.ok(c, appointment, 'Appointment updated successfully');
	},

	/** POST /appointments/:id/actions */
	async action(c: Context) {
		const { action } = await c.req.json();
		const appointment = await appointmentService.applyAction(param(c), action, userId(c));

		return response.ok(c, appointment, 'Appointment updated successfully');
	},

	/** POST /appointments/:id/invoice */
	async invoice(c: Context) {
		return response.created(c, await appointmentService.createInvoice(param(c), userId(c)), 'Draft invoice created');
	},

	/** GET /appointments/resources */
	async resources(c: Context) {
		return response.ok(c, await appointmentService.getResources());
	},

	/** POST /appointments/resources */
	async createResource(c: Context) {
		const resource = await appointmentService.createResource({ ...(await resourceBody(c)), created_by: userId(c) });

		return response.created(c, resource, 'Resource created successfully');
	},

	/** PUT /appointments/resources/:id */
	async updateResource(c: Context) {
		const resource = await appointmentService.updateResource(param(c), { ...(await resourceBody(c)), updated_by: userId(c) });

		return response.ok(c, resource, 'Resource updated successfully');
	},

	/** DELETE /appointments/resources/:id — only while unused */
	async deleteResource(c: Context) {
		await appointmentService.deleteResource(param(c));

		return response.success(c, 'Resource deleted successfully');
	},
};
