'use client';

import { useState } from 'react';
import { ChevronDown, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { Icon, type IconName } from '@/components/icon';
import { IconPicker } from '@/components/icon-picker';
import { CONTENT_LOCALE_LABELS } from '@/features/setting/components/tabs/content-locale-switcher';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/libs/utils';
import type { TContentLocale } from '@/contracts';
import { BUTTON_SIZES, BUTTON_VARIANTS, HEADER_BUTTON_LIMIT, type TTheme } from '@/modules/page-builder/site-contracts';

type THeaderButton = TTheme['headerButtons'][number];

function Choice<T extends string>({ id, label, value, values, onChange, disabled }: { id: string; label: string; value: T; values: readonly (readonly [T, string])[]; onChange: (value: T) => void; disabled: boolean }) {
	return (
		<div className="grid content-start gap-2">
			<Label htmlFor={id}>{label}</Label>
			<Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{values.map(([option, text]) => (
						<SelectItem key={option} value={option}>{text}</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
}

const capitalized = <T extends string>(value: T) => [value, value[0].toUpperCase() + value.slice(1)] as const;

const SIZE_LABELS: Record<THeaderButton['size'], string> = {
	default: 'Default',
	xs: 'Extra small',
	sm: 'Small',
	lg: 'Large',
	icon: 'Icon only',
	'icon-xs': 'Icon only, extra small',
	'icon-sm': 'Icon only, small',
	'icon-lg': 'Icon only, large',
};

/** `translating` is the language whose labels are edited, when it is not the default one */
export function HeaderButtons({ value, onChange, disabled, translating }: { value: THeaderButton[]; onChange: (buttons: THeaderButton[]) => void; disabled: boolean; translating?: TContentLocale }) {
	const [open, setOpen] = useState<string | null>(value[0]?.id ?? null);
	const [dragged, setDragged] = useState<number | null>(null);
	const canReorder = !disabled && value.length > 1;
	const set = (index: number, change: Partial<THeaderButton>) => onChange(value.map((button, i) => (i === index ? { ...button, ...change } : button)));

	const move = (from: number, to: number) => {
		if (to < 0 || to >= value.length || from === to) return;
		const next = [...value];
		next.splice(to, 0, ...next.splice(from, 1));
		onChange(next);
	};

	const add = () => {
		const id = Math.random().toString(36).slice(2, 10);
		onChange([...value, { id, label: '', labels: {}, url: '', newTab: false, variant: 'default', size: 'sm', icon: '' }]);
		setOpen(id);
	};

	return (
		<fieldset className="grid gap-3">
			<div className="flex items-center justify-between gap-3">
				<legend className="float-left text-sm font-medium">Action buttons</legend>
				<div className="flex items-center gap-3">
					<span className="text-muted-foreground text-xs tabular-nums">({value.length}/{HEADER_BUTTON_LIMIT})</span>
					<Button type="button" variant="outline" size="icon-sm" aria-label="Add button" title={translating ? 'Add buttons in the default language' : value.length < HEADER_BUTTON_LIMIT ? 'Add button' : `At most ${HEADER_BUTTON_LIMIT} buttons`} disabled={disabled || !!translating || value.length >= HEADER_BUTTON_LIMIT} onClick={add}>
						<Plus />
					</Button>
				</div>
			</div>

			{value.map((button, index) => (
				<div
					key={button.id}
					onDragOver={(event) => dragged !== null && event.preventDefault()}
					onDrop={(event) => {
						event.preventDefault();
						if (dragged !== null) move(dragged, index);
						setDragged(null);
					}}
				>
					<Collapsible open={open === button.id} onOpenChange={(next) => setOpen(next ? button.id : null)} className={cn('overflow-hidden rounded-md border', dragged === index && 'opacity-60')}>
						<div className="bg-muted/30 flex min-h-11 items-center gap-1 px-2">
							{canReorder && (
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									className="text-muted-foreground cursor-grab active:cursor-grabbing"
									aria-label={`Move button ${index + 1}, use the arrow keys`}
									draggable
									onDragStart={(event) => {
										event.dataTransfer.effectAllowed = 'move';
										event.dataTransfer.setData('text/plain', button.id);
										setDragged(index);
									}}
									onDragEnd={() => setDragged(null)}
									onKeyDown={(event) => {
										const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
										if (!step) return;
										event.preventDefault();
										move(index, index + step);
									}}
								>
									<GripVertical />
								</Button>
							)}
							<CollapsibleTrigger asChild>
								<button type="button" className="group flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
									<span className="bg-background text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-md border">
										<Icon name={(button.icon || 'MousePointerClick') as IconName} className="size-3.5" />
									</span>
									<span className="min-w-0 flex-1">
										<span className="block truncate text-xs font-medium">{(translating && button.labels[translating]) || button.label || `Button ${index + 1}`}</span>
										<span className="text-muted-foreground block truncate text-[11px]">{button.url || 'No address yet'}</span>
									</span>
									<ChevronDown className="text-muted-foreground size-4 transition-transform group-data-[state=open]:rotate-180" />
								</button>
							</CollapsibleTrigger>
							{!disabled && (
								<Button type="button" variant="ghost" size="icon-xs" className="text-destructive hover:text-destructive" aria-label={`Delete button ${index + 1}`} onClick={() => onChange(value.filter((_, i) => i !== index))}>
									<Trash2 />
								</Button>
							)}
						</div>

						<CollapsibleContent>
							<div className="grid gap-4 border-t p-3">
								<div className="grid gap-3 sm:grid-cols-2">
									<div className="grid content-start gap-2">
										<Label htmlFor={`label-${button.id}`}>{translating ? `Label (${CONTENT_LOCALE_LABELS[translating]})` : 'Label'}</Label>
										<Input
											id={`label-${button.id}`}
											placeholder={translating ? button.label : 'For example: Register now'}
											maxLength={40}
											value={translating ? (button.labels[translating] ?? '') : button.label}
											onChange={(e) => set(index, translating ? { labels: { ...button.labels, [translating]: e.target.value } } : { label: e.target.value })}
											disabled={disabled}
										/>
									</div>
									<div className="grid content-start gap-2">
										<Label>Icon</Label>
										<div className="flex gap-2">
											<IconPicker value={button.icon} onChange={(icon) => set(index, { icon })} disabled={disabled} className="min-w-0 flex-1" />
											{button.icon && !disabled && (
												<Button type="button" variant="outline" size="icon" aria-label="Remove icon" onClick={() => set(index, { icon: '' })}>
													<X />
												</Button>
											)}
										</div>
									</div>
								</div>

								<div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
									<div className="grid content-start gap-2">
										<Label htmlFor={`url-${button.id}`}>URL</Label>
										<Input id={`url-${button.id}`} placeholder="/page or https://example.com" value={button.url} onChange={(e) => set(index, { url: e.target.value })} disabled={disabled} />
										<p className="text-muted-foreground text-xs">An address on this site or a full URL.</p>
									</div>
									<Choice id={`target-${button.id}`} label="Target" value={button.newTab ? 'blank' : 'self'} values={[['self', 'Same tab'], ['blank', 'New tab']]} onChange={(target) => set(index, { newTab: target === 'blank' })} disabled={disabled} />
								</div>

								<div className="grid gap-3 sm:grid-cols-2">
									<Choice id={`variant-${button.id}`} label="Variant" value={button.variant} values={BUTTON_VARIANTS.map(capitalized)} onChange={(variant) => set(index, { variant })} disabled={disabled} />
									<Choice id={`size-${button.id}`} label="Size" value={button.size} values={BUTTON_SIZES.map((size) => [size, SIZE_LABELS[size]] as const)} onChange={(size) => set(index, { size })} disabled={disabled} />
								</div>
							</div>
						</CollapsibleContent>
					</Collapsible>
				</div>
			))}

			{value.length === 0 && <p className="text-muted-foreground rounded-md border border-dashed p-4 text-center text-xs">No action buttons yet.</p>}
		</fieldset>
	);
}
