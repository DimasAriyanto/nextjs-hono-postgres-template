import { Hono } from 'hono';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { appointmentsController } from './controller';
import { appointmentActionRequest, appointmentIdParam, appointmentRequest, resourceRequest } from './validator';

const requireView = checkPermission('menu.appointment.view');
const requireManage = checkPermission('menu.appointment.manage');
const requireInvoicing = checkPermission('menu.invoice.manage');

export const appointmentsRoutes = new Hono()
	.use(auth)
	.get('/', requireView, appointmentsController.index)
	.get('/schedule', requireView, appointmentsController.schedule)
	.get('/summary', requireView, appointmentsController.summary)
	.get('/lookup/customers', requireManage, appointmentsController.customerOptions)
	.get('/lookup/services', requireManage, appointmentsController.serviceOptions)
	.get('/resources', requireView, appointmentsController.resources)
	.post('/resources', requireManage, resourceRequest, appointmentsController.createResource)
	.put('/resources/:id', requireManage, appointmentIdParam, resourceRequest, appointmentsController.updateResource)
	.delete('/resources/:id', requireManage, appointmentIdParam, appointmentsController.deleteResource)
	.get('/:id', requireView, appointmentIdParam, appointmentsController.show)
	.post('/', requireManage, appointmentRequest, appointmentsController.create)
	.put('/:id', requireManage, appointmentIdParam, appointmentRequest, appointmentsController.update)
	.post('/:id/actions', requireManage, appointmentIdParam, appointmentActionRequest, appointmentsController.action)
	.post('/:id/invoice', requireManage, requireInvoicing, appointmentIdParam, appointmentsController.invoice);
