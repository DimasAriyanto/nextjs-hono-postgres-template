import { Hono } from 'hono';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { paymentsController } from './controller';
import { paymentIdParam, paymentRequest, voidPaymentRequest } from './validator';
// Registers payments with the invoice module as soon as the routes are loaded
import './settlement';

const requireView = checkPermission('menu.payment.view');
const requireManage = checkPermission('menu.payment.manage');

export const paymentsRoutes = new Hono()
	.use(auth)
	.get('/', requireView, paymentsController.index)
	.get('/summary', requireView, paymentsController.summary)
	.get('/lookup/invoices', requireManage, paymentsController.payableInvoices)
	.get('/:id', requireView, paymentIdParam, paymentsController.show)
	.post('/', requireManage, paymentRequest, paymentsController.create)
	.post('/:id/void', requireManage, paymentIdParam, voidPaymentRequest, paymentsController.void);
