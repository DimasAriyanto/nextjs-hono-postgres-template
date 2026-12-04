import { Contact } from 'lucide-react';
import type { TModuleMenuItem } from '@/types/module';

const menu: TModuleMenuItem[] = [
	{ group: 'Business', title: 'Customer', url: '/gundala-admin/d/customer', icon: Contact, permission: 'menu.customer.view' },
];

export default menu;
