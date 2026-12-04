import { Hono } from 'hono';
import { productsController } from '../controllers';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { createProductRequest, updateProductRequest, productIdParam } from '@/server/http/validators/products.validator';

const requireView = checkPermission('menu.product.view');
const requireManage = checkPermission('menu.product.manage');

export const productsRoutes = new Hono()
	.use(auth)
	.get('/', requireView, productsController.index)
	.get('/:id', requireView, productIdParam, productsController.show)
	.post('/', requireManage, createProductRequest, productsController.create)
	.put('/:id', requireManage, productIdParam, updateProductRequest, productsController.update)
	.delete('/:id', requireManage, productIdParam, productsController.delete);
