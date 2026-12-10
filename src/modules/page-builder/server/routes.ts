import { Hono } from 'hono';
import { pagesController } from './controller';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { createPageRequest, pageIdParam, publicPageQuery, savePageDocumentRequest, updatePageRequest } from './validator';

const requireView = checkPermission('menu.page.view');
const requireManage = checkPermission('menu.page.manage');

export const pagesRoutes = new Hono()
	.get('/public/home', publicPageQuery, pagesController.publicHome)
	.get('/public/slug/:slug', publicPageQuery, pagesController.publicShow)
	.get('/', auth, requireView, pagesController.index)
	.get('/:id', auth, requireView, pageIdParam, pagesController.show)
	.post('/', auth, requireManage, createPageRequest, pagesController.create)
	.put('/:id', auth, requireManage, pageIdParam, updatePageRequest, pagesController.update)
	.put('/:id/document', auth, requireManage, pageIdParam, savePageDocumentRequest, pagesController.saveDocument)
	.post('/:id/publish', auth, requireManage, pageIdParam, pagesController.publish)
	.post('/:id/unpublish', auth, requireManage, pageIdParam, pagesController.unpublish)
	.delete('/:id', auth, requireManage, pageIdParam, pagesController.delete);
