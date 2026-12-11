import { Hono } from 'hono';
import { auth } from '@/server/http/middlewares/auth';
import { checkPermission } from '@/server/http/middlewares/permission';
import { __camels__Controller } from './controller';
import { __camel__IdParam, create__Pascal__Request, update__Pascal__Request } from './validator';

const requireView = checkPermission('menu.__kebab__.view');
const requireManage = checkPermission('menu.__kebab__.manage');

export const __camels__Routes = new Hono()
	.use(auth)
	.get('/', requireView, __camels__Controller.index)
	.get('/:id', requireView, __camel__IdParam, __camels__Controller.show)
	.post('/', requireManage, create__Pascal__Request, __camels__Controller.create)
	.put('/:id', requireManage, __camel__IdParam, update__Pascal__Request, __camels__Controller.update)
	.delete('/:id', requireManage, __camel__IdParam, __camels__Controller.delete);
