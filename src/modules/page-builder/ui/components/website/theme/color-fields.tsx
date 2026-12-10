'use client';

import { useRef } from 'react';
import { Pipette, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TTheme } from '@/modules/page-builder/site-contracts';

export type TThemeColors = TTheme['colors'] & { primary: string };

/** `fallback` is what the site shows while a color is left blank, see globals.css */
const COLORS: { key: keyof TThemeColors; label: string; fallback: string }[] = [
	{ key: 'primary', label: 'Primary', fallback: '#171717' },
	{ key: 'accent', label: 'Accent', fallback: '#f5f5f5' },
	{ key: 'background', label: 'Background', fallback: '#ffffff' },
	{ key: 'foreground', label: 'Foreground', fallback: '#0a0a0a' },
	{ key: 'muted', label: 'Muted', fallback: '#f5f5f5' },
];

export const isColor = (value: string) => value === '' || /^#[0-9a-f]{6}$/i.test(value);

function ColorField({ id, label, fallback, value, onChange, disabled }: { id: string; label: string; fallback: string; value: string; onChange: (value: string) => void; disabled: boolean }) {
	const picker = useRef<HTMLInputElement>(null);
	const valid = isColor(value);
	const shown = value && valid ? value : fallback;

	return (
		<div className="grid content-start gap-2">
			<Label htmlFor={id}>{label}</Label>
			<div className="flex items-center gap-2">
				<span className="relative size-9 shrink-0 rounded-md border p-1">
					<span className="block size-full rounded-sm border" style={{ backgroundColor: shown }} aria-hidden="true" />
					<input
						ref={picker}
						type="color"
						aria-label={`Pick ${label.toLowerCase()} color`}
						value={shown}
						onChange={(e) => onChange(e.target.value.toUpperCase())}
						disabled={disabled}
						className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
					/>
				</span>
				<div className="focus-within:ring-ring/50 focus-within:border-ring flex h-9 min-w-0 flex-1 items-center rounded-md border focus-within:ring-[3px]">
					<span className="text-muted-foreground pl-3 text-xs">HEX</span>
					<Input
						id={id}
						value={value}
						maxLength={7}
						spellCheck={false}
						placeholder="Default"
						aria-invalid={!valid}
						onChange={(e) => onChange(e.target.value.toUpperCase())}
						disabled={disabled}
						className="h-full min-w-0 border-0 px-2 font-mono shadow-none placeholder:font-sans focus-visible:ring-0 dark:bg-transparent"
					/>
					{value && !disabled && (
						<Button type="button" variant="ghost" size="icon-xs" aria-label={`Reset ${label.toLowerCase()} color`} title="Back to default" onClick={() => onChange('')}>
							<RotateCcw />
						</Button>
					)}
					<Button type="button" variant="ghost" size="icon-xs" className="mr-1" aria-label={`Open ${label.toLowerCase()} color picker`} disabled={disabled} onClick={() => picker.current?.showPicker()}>
						<Pipette />
					</Button>
				</div>
			</div>
			{!valid && <p className="text-destructive text-xs">Use six hex digits, such as #2563EB.</p>}
		</div>
	);
}

export function ColorFields({ value, onChange, disabled }: { value: TThemeColors; onChange: (key: keyof TThemeColors, value: string) => void; disabled: (key: keyof TThemeColors) => boolean }) {
	return (
		<div className="grid gap-5 sm:grid-cols-2">
			{COLORS.map(({ key, label, fallback }) => (
				<ColorField key={key} id={`color-${key}`} label={label} fallback={fallback} value={value[key]} onChange={(next) => onChange(key, next)} disabled={disabled(key)} />
			))}
		</div>
	);
}
