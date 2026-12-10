'use client';

import { ArrowDown, ArrowUp, ChevronRight, Copy, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	ALIGNMENTS,
	SECTION_BACKGROUNDS,
	SECTION_PADDINGS,
	SECTION_WIDTHS,
	type TElementType,
	type TPageDocument,
	type TPageSection,
} from '@/modules/page-builder/contracts';
import {
	addColumn,
	addSection,
	createElement,
	createSection,
	duplicateNode,
	ELEMENT_LABELS,
	findNode,
	moveNode,
	removeNode,
	updateColumn,
	updateElement,
	updateSection,
} from '@/modules/page-builder/ui/document';
import { ChoiceField } from './choice-field';
import { ElementFields } from './element-fields';

const titled = (values: readonly string[]): [string, string][] => values.map((value) => [value, value.charAt(0).toUpperCase() + value.slice(1)]);
const PADDING_LABELS: Record<TPageSection['settings']['padding'], string> = { none: 'None', sm: 'Small', md: 'Medium', lg: 'Large' };
const WIDTHS: [string, string][] = Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1} of 12`]);

interface InspectorProps {
	document: TPageDocument;
	selectedId: string | null;
	onSelect: (id: string | null) => void;
	onChange: (document: TPageDocument) => void;
}

/** Settings of whatever is selected on the canvas */
export function Inspector({ document, selectedId, onSelect, onChange }: InspectorProps) {
	const node = findNode(document, selectedId);

	const insertSection = (columns: number) => {
		const section = createSection(columns);
		onChange(addSection(document, section));
		onSelect(section.id);
	};

	const sectionButtons = (
		<div className="grid gap-2">
			<p className="text-sm font-medium">Add section</p>
			<div className="grid grid-cols-4 gap-2">
				{[1, 2, 3, 4].map((columns) => (
					<Button key={columns} variant="outline" size="sm" onClick={() => insertSection(columns)} aria-label={`Add section with ${columns} column(s)`}>
						{columns} col
					</Button>
				))}
			</div>
		</div>
	);

	if (!node) {
		return (
			<div className="grid gap-4">
				<p className="text-sm text-muted-foreground">Click anything on the page to edit it.</p>
				{sectionButtons}
			</div>
		);
	}

	const id = node.kind === 'element' ? node.element.id : node.kind === 'column' ? node.column.id : node.section.id;
	const trail = [
		{ id: node.section.id, label: 'Section' },
		...(node.kind !== 'section' ? [{ id: node.column.id, label: 'Column' }] : []),
		...(node.kind === 'element' ? [{ id: node.element.id, label: ELEMENT_LABELS[node.element.type] }] : []),
	];

	const setSection = (settings: Partial<TPageSection['settings']>) =>
		onChange(updateSection(document, node.section.id, (section) => ({ ...section, settings: { ...section.settings, ...settings } })));

	const remove = () => {
		onChange(removeNode(document, id));
		onSelect(trail.at(-2)?.id ?? null);
	};

	return (
		<div className="grid gap-4">
			<div className="flex flex-wrap items-center gap-1 text-sm">
				{trail.map((item, index) => (
					<span key={item.id} className="flex items-center gap-1">
						{index > 0 && <ChevronRight className="size-3 text-muted-foreground" />}
						<button type="button" onClick={() => onSelect(item.id)} className={item.id === id ? 'font-semibold' : 'text-muted-foreground hover:underline'}>
							{item.label}
						</button>
					</span>
				))}
			</div>

			<div className="flex items-center gap-1">
				<Button variant="outline" size="sm" disabled={node.index === 0} onClick={() => onChange(moveNode(document, id, -1))} aria-label="Move up" title={node.kind === 'column' ? 'Move left' : 'Move up'}>
					<ArrowUp className={node.kind === 'column' ? 'size-4 -rotate-90' : 'size-4'} />
				</Button>
				<Button variant="outline" size="sm" disabled={node.index === node.count - 1} onClick={() => onChange(moveNode(document, id, 1))} aria-label="Move down" title={node.kind === 'column' ? 'Move right' : 'Move down'}>
					<ArrowDown className={node.kind === 'column' ? 'size-4 -rotate-90' : 'size-4'} />
				</Button>
				{node.kind !== 'column' && (
					<Button variant="outline" size="sm" onClick={() => onChange(duplicateNode(document, id))} aria-label="Duplicate" title="Duplicate">
						<Copy className="size-4" />
					</Button>
				)}
				<Button variant="outline" size="sm" className="ml-auto text-red-500" disabled={node.kind === 'column' && node.count === 1} onClick={remove} aria-label="Remove" title="Remove">
					<Trash2 className="size-4" />
				</Button>
			</div>

			{node.kind === 'section' && (
				<>
					<ChoiceField label="Background" value={node.section.settings.background} options={titled(SECTION_BACKGROUNDS)} onChange={(v) => setSection({ background: v as TPageSection['settings']['background'] })} />
					<ChoiceField label="Vertical space" value={node.section.settings.padding} options={SECTION_PADDINGS.map((v) => [v, PADDING_LABELS[v]])} onChange={(v) => setSection({ padding: v as TPageSection['settings']['padding'] })} />
					<ChoiceField label="Width" value={node.section.settings.width} options={titled(SECTION_WIDTHS)} onChange={(v) => setSection({ width: v as TPageSection['settings']['width'] })} />
					<Button variant="outline" size="sm" disabled={node.section.columns.length >= 6} onClick={() => onChange(addColumn(document, node.section.id))}>
						<Plus className="size-4 mr-1" />
						Add column
					</Button>
					{sectionButtons}
				</>
			)}

			{node.kind === 'column' && (
				<>
					{(['desktop', 'tablet', 'mobile'] as const).map((viewport) => (
						<ChoiceField
							key={viewport}
							label={`Width on ${viewport}`}
							value={String(node.column.width[viewport])}
							options={WIDTHS}
							onChange={(v) => onChange(updateColumn(document, node.column.id, (column) => ({ ...column, width: { ...column.width, [viewport]: Number(v) } })))}
						/>
					))}
					<div className="grid gap-2">
						<p className="text-sm font-medium">Add element</p>
						<div className="grid grid-cols-2 gap-2">
							{(Object.keys(ELEMENT_LABELS) as TElementType[]).map((type) => (
								<Button
									key={type}
									variant="outline"
									size="sm"
									onClick={() => {
										const element = createElement(type);
										onChange(updateColumn(document, node.column.id, (column) => ({ ...column, elements: [...column.elements, element] })));
										onSelect(element.id);
									}}
								>
									{ELEMENT_LABELS[type]}
								</Button>
							))}
						</div>
					</div>
				</>
			)}

			{node.kind === 'element' && (
				<>
					<ChoiceField
						label="Alignment"
						value={node.element.settings.align}
						options={titled(ALIGNMENTS)}
						onChange={(align) => onChange(updateElement(document, { ...node.element, settings: { align: align as (typeof ALIGNMENTS)[number] } }))}
					/>
					<ElementFields element={node.element} onChange={(element) => onChange(updateElement(document, element))} />
					<Button variant="outline" size="sm" onClick={() => onSelect(node.column.id)}>
						<Plus className="size-4 mr-1" />
						Add another element
					</Button>
				</>
			)}
		</div>
	);
}
