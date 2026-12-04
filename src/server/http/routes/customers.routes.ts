import { Hono } from 'hono';
import { customersController } from '../controllers';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { createCustomerRequest, updateCustomerRequest, customerIdParam } from '@/server/http/validators/customers.validator';

const requireView = checkPermission('menu.customer.view');
const requireManage = checkPermission('menu.customer.manage');

export const customersRoutes = new Hono()
	.use(auth)
	.get('/', requireView, customersController.index)
	.get('/:id', requireView, customerIdParam, customersController.show)
	.post('/', requireManage, createCustomerRequest, customersController.create)
	.put('/:id', requireManage, customerIdParam, updateCustomerRequest, customersController.update)
	.delete('/:id', requireManage, customerIdParam, customersController.delete);
