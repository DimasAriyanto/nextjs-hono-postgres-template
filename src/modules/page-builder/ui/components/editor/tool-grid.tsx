'use client';

import { useState } from 'react';
import { ChevronDown, SearchX, type LucideIcon } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import type { TDragSource } from '@/modules/page-builder/ui/document';
import { QUICK_LAYOUTS } from './tools';

/** Lets a palette button be dragged onto the page as well as clicked */
export type TPaletteDrag = (source: TDragSource) => {
	draggable: true;
	onDragStart: (event: React.DragEvent) => void;
	onDragEnd: () => void;
};

export type TTool = { id: string; label: string; icon: LucideIcon; source: TDragSource };

type TToolsProps = { onAdd: (source: TDragSource) => void; paletteDrag: TPaletteDrag };

const TILE = 'border-border group-hover:border-primary/60 group-focus-visible:ring-ring/50 flex w-full rounded-md border transition-colors group-focus-visible:ring-3';
const CAPTION = 'text-muted-foreground group-hover:text-foreground px-0.5 text-xs leading-snug';

function Group({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<Collapsible defaultOpen className="group/collapsible grid gap-2.5">
			<CollapsibleTrigger className="flex items-center justify-between gap-2 px-1">
				<span className="text-muted-foreground text-[11px] font-medium uppercase">{label}</span>
				<ChevronDown className="text-muted-foreground size-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
			</CollapsibleTrigger>
			<CollapsibleContent>{children}</CollapsibleContent>
		</Collapsible>
	);
}

export function ToolGrid({ label, tools, searchable, onAdd, paletteDrag }: TToolsProps & { label: string; tools: TTool[]; searchable?: boolean }) {
	const [query, setQuery] = useState('');
	const found = tools.filter((tool) => tool.label.toLowerCase().includes(query.trim().toLowerCase()));

	return (
		<Group label={label}>
			<div className="grid gap-3">
				{searchable && <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search elements" aria-label="Search elements" className="h-8" />}
				{found.length ? (
					<div className="grid grid-cols-3 gap-x-2 gap-y-3">
						{found.map((tool) => (
							<button key={tool.id} type="button" className="group grid min-w-0 content-start gap-1.5 text-left outline-none" {...paletteDrag(tool.source)} onClick={() => onAdd(tool.source)}>
								<span className={`${TILE} aspect-square items-center justify-center`}>
									<tool.icon className="text-muted-foreground group-hover:text-foreground size-5" />
								</span>
								<span className={`${CAPTION} line-clamp-2`}>{tool.label}</span>
							</button>
						))}
					</div>
				) : (
					<div className="text-muted-foreground flex min-h-24 flex-col items-center justify-center gap-2 rounded-md border border-dashed text-xs">
						<SearchX className="size-5" />
						Nothing found.
					</div>
				)}
			</div>
		</Group>
	);
}

export function QuickLayoutGrid({ onAdd, paletteDrag }: TToolsProps) {
	return (
		<Group label="Quick layouts">
			<div className="grid grid-cols-2 gap-x-2 gap-y-3">
				{QUICK_LAYOUTS.map(({ label, sizes }) => (
					<button key={label} type="button" className="group grid min-w-0 content-start gap-1.5 text-left outline-none" {...paletteDrag({ columns: sizes })} onClick={() => onAdd({ columns: sizes })}>
						<span className={`${TILE} h-14 items-center gap-1 px-3`} aria-hidden>
							{sizes.map((size, index) => (
								<span key={index} className="border-border bg-muted h-7 min-w-0 basis-0 rounded-sm border" style={{ flexGrow: size }} />
							))}
						</span>
						<span className={`${CAPTION} truncate`}>{label}</span>
					</button>
				))}
			</div>
		</Group>
	);
}
