import type { LucideIcon } from 'lucide-react';
import type { TMenuPermissionKey } from '@/constants/permissions';

/** A sidebar entry contributed by a module (see `src/modules/<name>/menu.ts`) */
export type TModuleMenuItem = {
	/** Sidebar group label. Joins an existing group with the same label, otherwise creates one */
	group: string;
	title: string;
	url: string;
	icon: LucideIcon;
	permission: TMenuPermissionKey;
};
