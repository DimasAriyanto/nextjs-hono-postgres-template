import { MODULE_PERMISSIONS } from '@/modules/_generated/permissions';

export const MENU_PERMISSIONS = [
	{ key: 'menu.dashboard.view', menu: 'Dashboard', action: 'view' },
	{ key: 'menu.user.view', menu: 'User', action: 'view' },
	{ key: 'menu.user.manage', menu: 'User', action: 'manage' },
	{ key: 'menu.role.view', menu: 'Role', action: 'view' },
	{ key: 'menu.role.manage', menu: 'Role', action: 'manage' },
	{ key: 'menu.article.view', menu: 'Article', action: 'view' },
	{ key: 'menu.article.manage', menu: 'Article', action: 'manage' },
	{ key: 'menu.gallery.view', menu: 'Gallery', action: 'view' },
	{ key: 'menu.gallery.manage', menu: 'Gallery', action: 'manage' },
	{ key: 'menu.faq.view', menu: 'Faq', action: 'view' },
	{ key: 'menu.faq.manage', menu: 'Faq', action: 'manage' },
	{ key: 'menu.product.view', menu: 'Product', action: 'view' },
	{ key: 'menu.product.manage', menu: 'Product', action: 'manage' },
	// Installed modules (src/modules)
	...MODULE_PERMISSIONS,
	{ key: 'menu.settings.view', menu: 'Settings', action: 'view' },
	{ key: 'menu.settings.manage', menu: 'Settings', action: 'manage' },
] as const;

export type TMenuPermissionKey = (typeof MENU_PERMISSIONS)[number]['key'];
