import { ReceiptText } from 'lucide-react';
import type { TModuleMenuItem } from '@/types/module';

const menu: TModuleMenuItem[] = [
	{ group: 'Business', title: 'Invoice', url: '/gundala-admin/d/invoice', icon: ReceiptText, permission: 'menu.invoice.view' },
];

export default menu;
