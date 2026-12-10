/** Editing a menu tree. Every operation returns a new tree and leaves the given one alone */
import { MENU_MAX_DEPTH, type TMenuItem } from '@/modules/page-builder/site-contracts';

export type TDropPosition = 'before' | 'after' | 'inside';

export function createMenuItem(): TMenuItem {
	return {
		id: Math.random().toString(36).slice(2, 12),
		title: '',
		description: '',
		link_type: 'page',
		target_id: null,
		url: '',
		new_tab: false,
		submenu: 'dropdown',
		visible: true,
		children: [],
	};
}

const height = (item: TMenuItem): number => 1 + Math.max(0, ...item.children.map(height));

export function findItem(items: TMenuItem[], id: string): TMenuItem | null {
	for (const item of items) {
		const found = item.id === id ? item : findItem(item.children, id);
		if (found) return found;
	}

	return null;
}

export const updateItem = (items: TMenuItem[], next: TMenuItem): TMenuItem[] =>
	items.map((item) => (item.id === next.id ? next : { ...item, children: updateItem(item.children, next) }));

export const removeItem = (items: TMenuItem[], id: string): TMenuItem[] =>
	items.filter((item) => item.id !== id).map((item) => ({ ...item, children: removeItem(item.children, id) }));

/** Puts `item` next to or into `targetId`; `depth` is the level of `items` */
function insert(items: TMenuItem[], item: TMenuItem, targetId: string, position: TDropPosition): TMenuItem[] {
	return items.flatMap((current) => {
		if (current.id !== targetId) return [{ ...current, children: insert(current.children, item, targetId, position) }];
		if (position === 'inside') return [{ ...current, children: [...current.children, item] }];

		return position === 'before' ? [item, current] : [current, item];
	});
}

function depthOf(items: TMenuItem[], id: string, depth = 1): number {
	for (const item of items) {
		const found = item.id === id ? depth : depthOf(item.children, id, depth + 1);
		if (found) return found;
	}

	return 0;
}

/** Moves an item with everything under it. `null` when that would nest it in itself or too deep */
export function moveItem(items: TMenuItem[], id: string, targetId: string, position: TDropPosition): TMenuItem[] | null {
	const item = findItem(items, id);
	if (!item || id === targetId || findItem(item.children, targetId)) return null;

	const depth = depthOf(items, targetId) + (position === 'inside' ? 1 : 0);
	if (!depth || depth + height(item) - 1 > MENU_MAX_DEPTH) return null;

	return insert(removeItem(items, id), item, targetId, position);
}

/** The siblings of an item, its place among them and the parent */
function locate(items: TMenuItem[], id: string, parent: TMenuItem | null = null): { siblings: TMenuItem[]; index: number; parent: TMenuItem | null } | null {
	const index = items.findIndex((item) => item.id === id);
	if (index >= 0) return { siblings: items, index, parent };
	for (const item of items) {
		const found = locate(item.children, id, item);
		if (found) return found;
	}

	return null;
}

export type TMenuStep = 'up' | 'down' | 'indent' | 'outdent';

/** The same moves as dragging, for the keyboard and for touch screens. `null` when not possible */
export function stepItem(items: TMenuItem[], id: string, step: TMenuStep): TMenuItem[] | null {
	const place = locate(items, id);
	if (!place) return null;
	const { siblings, index, parent } = place;

	if (step === 'up') return index > 0 ? moveItem(items, id, siblings[index - 1].id, 'before') : null;
	if (step === 'down') return index < siblings.length - 1 ? moveItem(items, id, siblings[index + 1].id, 'after') : null;
	if (step === 'indent') return index > 0 ? moveItem(items, id, siblings[index - 1].id, 'inside') : null;

	return parent ? moveItem(items, id, parent.id, 'after') : null;
}
