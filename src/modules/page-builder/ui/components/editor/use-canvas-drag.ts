'use client';

import { useRef, useState } from 'react';
import type { TPageDocument } from '@/modules/page-builder/contracts';
import { dropNode, findNode, resolveDrop, sourceKind, type TDragSource, type TDrop } from '@/modules/page-builder/ui/document';

type TIndicator = { id: string; after: boolean } | null;

/**
 * Native drag and drop for the canvas and the palette. Nodes nest, so each only claims what it can
 * take (columns take elements, sections take sections) and lets the rest bubble to its parent.
 */
export function useCanvasDrag(document: TPageDocument, onDrop: (document: TPageDocument, id: string) => void) {
	// A ref because the dragged data cannot be read from the event until it is dropped
	const source = useRef<TDragSource | null>(null);
	const [indicator, setIndicator] = useState<TIndicator>(null);

	const start = (event: React.DragEvent, dragged: TDragSource) => {
		event.stopPropagation();
		source.current = dragged;
		event.dataTransfer.effectAllowed = 'copyMove';
		// Firefox does not start a drag without data
		event.dataTransfer.setData('text/plain', '');
	};

	const end = () => {
		source.current = null;
		setIndicator(null);
	};

	/** Where the pointer says the dragged node should go, or `null` if this node is not a target */
	const place = (event: React.DragEvent, targetId: string): TDrop | null => {
		if (!source.current) return null;
		const kind = sourceKind(document, source.current);
		const target = findNode(document, targetId);
		if (!kind || !target) return null;

		const box = event.currentTarget.getBoundingClientRect();
		const after = kind === 'column' ? event.clientX > box.x + box.width / 2 : event.clientY > box.y + box.height / 2;
		const drop = { targetId, after };

		return resolveDrop(document, source.current, drop) ? drop : null;
	};

	const over = (event: React.DragEvent, drop: TDrop | null) => {
		if (!drop) return;
		event.preventDefault();
		event.stopPropagation();
		setIndicator((current) => {
			if (!drop.targetId) return null;
			if (current?.id === drop.targetId && current.after === drop.after) return current;

			return { id: drop.targetId, after: drop.after };
		});
	};

	const finish = (event: React.DragEvent, drop: TDrop | null) => {
		if (!drop || !source.current) return;
		event.preventDefault();
		event.stopPropagation();
		const result = dropNode(document, source.current, drop);
		end();
		if (result) onDrop(result.document, result.id);
	};

	// The empty space below the last section takes sections
	const bottom: TDrop = { targetId: null, after: false };
	const atBottom = () => (source.current && sourceKind(document, source.current) === 'section' ? bottom : null);

	return {
		indicator,
		nodeProps: (id: string) => ({
			draggable: true,
			onDragStart: (event: React.DragEvent) => start(event, { id }),
			onDragOver: (event: React.DragEvent) => over(event, place(event, id)),
			onDrop: (event: React.DragEvent) => finish(event, place(event, id)),
			onDragEnd: end,
		}),
		paletteProps: (dragged: TDragSource) => ({
			draggable: true as const,
			onDragStart: (event: React.DragEvent) => start(event, dragged),
			onDragEnd: end,
		}),
		canvasProps: {
			onDragOver: (event: React.DragEvent) => over(event, atBottom()),
			onDrop: (event: React.DragEvent) => finish(event, atBottom()),
		},
	};
}
