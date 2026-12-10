/** Pure edits on a page document. Every function returns a new document */
import type { TElementType, TPageColumn, TPageDocument, TPageElement, TPageSection } from '@/modules/page-builder/contracts';

// crypto.randomUUID only exists on https and localhost
const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const ELEMENT_LABELS: Record<TElementType, string> = {
	heading: 'Heading',
	paragraph: 'Paragraph',
	'rich-text': 'Rich text',
	image: 'Image',
	button: 'Button',
	list: 'List',
	quote: 'Quote',
	video: 'Video',
	accordion: 'Accordion',
	badge: 'Badge',
};

const DEFAULT_CONTENT: { [T in TElementType]: Extract<TPageElement, { type: T }>['content'] } = {
	heading: { text: 'Heading', level: 2 },
	paragraph: { text: 'Write something here.' },
	'rich-text': { html: '' },
	image: { url: '', alt: '', caption: '', link: '' },
	button: { label: 'Button', url: '', variant: 'primary', newTab: false },
	list: { items: ['First item'], ordered: false },
	quote: { text: 'Quote', author: '' },
	video: { url: '' },
	accordion: { items: [{ title: 'Question', text: 'Answer' }] },
	badge: { text: 'Badge' },
};

export const createElement = (type: TElementType) =>
	({ id: createId(), type, settings: { align: 'left' }, content: structuredClone(DEFAULT_CONTENT[type]) }) as TPageElement;

const createColumn = (desktop: number): TPageColumn => ({
	id: createId(),
	width: { desktop, tablet: desktop === 12 ? 12 : 6, mobile: 12 },
	elements: [],
});

export const createSection = (columns: number): TPageSection => ({
	id: createId(),
	settings: { background: 'none', padding: 'md', width: 'contained' },
	columns: Array.from({ length: columns }, () => createColumn(12 / columns)),
});

export type TNode =
	| { kind: 'section'; section: TPageSection; index: number; count: number }
	| { kind: 'column'; section: TPageSection; column: TPageColumn; index: number; count: number }
	| { kind: 'element'; section: TPageSection; column: TPageColumn; element: TPageElement; index: number; count: number };

export function findNode(document: TPageDocument, id: string | null): TNode | null {
	if (!id) return null;

	for (const [index, section] of document.sections.entries()) {
		if (section.id === id) return { kind: 'section', section, index, count: document.sections.length };

		for (const [columnIndex, column] of section.columns.entries()) {
			if (column.id === id) return { kind: 'column', section, column, index: columnIndex, count: section.columns.length };

			const elementIndex = column.elements.findIndex((element) => element.id === id);
			if (elementIndex >= 0) {
				return { kind: 'element', section, column, element: column.elements[elementIndex], index: elementIndex, count: column.elements.length };
			}
		}
	}

	return null;
}

/** Applies `edit` to whichever list holds the node */
function editSiblings(document: TPageDocument, id: string, edit: <T extends { id: string }>(list: T[], index: number) => T[]): TPageDocument {
	const apply = <T extends { id: string }>(list: T[]) => {
		const index = list.findIndex((item) => item.id === id);
		return index < 0 ? list : edit(list, index);
	};

	return {
		sections: apply(document.sections).map((section) => ({
			...section,
			columns: apply(section.columns).map((column) => ({ ...column, elements: apply(column.elements) })),
		})),
	};
}

export const moveNode = (document: TPageDocument, id: string, offset: -1 | 1) =>
	editSiblings(document, id, (list, index) => {
		const target = index + offset;
		if (target < 0 || target >= list.length) return list;

		const next = [...list];
		[next[index], next[target]] = [next[target], next[index]];
		return next;
	});

/** A section keeps at least one column */
export function removeNode(document: TPageDocument, id: string): TPageDocument {
	const node = findNode(document, id);
	if (node?.kind === 'column' && node.count === 1) return document;

	return editSiblings(document, id, (list, index) => list.filter((_, i) => i !== index));
}

function copyElement(element: TPageElement): TPageElement {
	return { ...structuredClone(element), id: createId() };
}

/** Copies a section or element, placed right after the original */
export function duplicateNode(document: TPageDocument, id: string): TPageDocument {
	const node = findNode(document, id);

	if (node?.kind === 'section') {
		const copy: TPageSection = {
			...structuredClone(node.section),
			id: createId(),
			columns: node.section.columns.map((column) => ({
				...structuredClone(column),
				id: createId(),
				elements: column.elements.map(copyElement),
			})),
		};
		return { sections: document.sections.toSpliced(node.index + 1, 0, copy) };
	}

	if (node?.kind === 'element') {
		return updateColumn(document, node.column.id, (column) => ({
			...column,
			elements: column.elements.toSpliced(node.index + 1, 0, copyElement(node.element)),
		}));
	}

	return document;
}

export const addSection = (document: TPageDocument, section: TPageSection): TPageDocument => ({
	sections: [...document.sections, section],
});

export const updateSection = (document: TPageDocument, id: string, edit: (section: TPageSection) => TPageSection): TPageDocument => ({
	sections: document.sections.map((section) => (section.id === id ? edit(section) : section)),
});

export const addColumn = (document: TPageDocument, sectionId: string) =>
	updateSection(document, sectionId, (section) =>
		section.columns.length >= 6 ? section : { ...section, columns: [...section.columns, createColumn(6)] },
	);

export const updateColumn = (document: TPageDocument, id: string, edit: (column: TPageColumn) => TPageColumn): TPageDocument => ({
	sections: document.sections.map((section) => ({
		...section,
		columns: section.columns.map((column) => (column.id === id ? edit(column) : column)),
	})),
});

export const updateElement = (document: TPageDocument, element: TPageElement): TPageDocument => ({
	sections: document.sections.map((section) => ({
		...section,
		columns: section.columns.map((column) => ({
			...column,
			elements: column.elements.map((item) => (item.id === element.id ? element : item)),
		})),
	})),
});
