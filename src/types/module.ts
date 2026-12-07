import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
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

/** A dashboard block contributed by a module (see `src/modules/<name>/widgets.ts`) */
export type TModuleWidget = {
	id: string;
	/** `stat` sits in the row of number cards, `panel` takes the full width below it */
	size: 'stat' | 'panel';
	/** Lower comes first, across all modules */
	order: number;
	permission: TMenuPermissionKey;
	Component: ComponentType;
};

/**
 * Fills a module with demo data (see `src/modules/<name>/server/seed.ts`). Must leave existing
 * data alone, and returns a line saying what it did.
 */
export type TModuleSeed = () => Promise<string>;
