import { PanelsTopLeft } from 'lucide-react';
import type { TModuleMenuItem } from '@/types/module';

const menu: TModuleMenuItem[] = [
	{ area: 'website', group: 'Content', title: 'Pages', url: '/gundala-admin/d/page-builder', icon: PanelsTopLeft, permission: 'menu.page.view' },
];

export default menu;
