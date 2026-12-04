import { Hono } from 'hono';
import { productCategoriesController } from '../controllers';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { createProductCategoryRequest, updateProductCategoryRequest, productCategoryIdParam } from '@/server/http/validators/product-categories.validator';

// Categories are managed from within the Product screen, so they ride on the product permissions.
const requireView = checkPermission('menu.product.view');
const requireManage = checkPermission('menu.product.manage');

export const productCategoriesRoutes = new Hono()
	.use(auth)
	.get('/', requireView, productCategoriesController.index)
	.get('/:id', requireView, productCategoryIdParam, productCategoriesController.show)
	.post('/', requireManage, createProductCategoryRequest, productCategoriesController.create)
	.put('/:id', requireManage, productCategoryIdParam, updateProductCategoryRequest, productCategoriesController.update)
	.delete('/:id', requireManage, productCategoryIdParam, productCategoriesController.delete);
