'use client';

import { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { AppearanceForm } from '@/features/setting/components/website';
import { toastMutationError } from '@/libs/toast';
import { cn } from '@/libs/utils';
import {
	BUTTON_SIZES,
	BUTTON_VARIANTS,
	FOOTER_LAYOUTS,
	HEADER_BUTTON_LIMIT,
	HEADER_LAYOUTS,
	themeSchema,
	type TTheme,
} from '@/modules/page-builder/site-contracts';
import * as siteApi from '@/modules/page-builder/ui/apis/site.api';
import { useCan, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { useTheme } from '@/modules/page-builder/ui/hooks/use-site';
import { SettingsCard, SwitchRow } from './settings-card';

const HEADER_INFO: Record<TTheme['headerLayout'], [string, string]> = {
	classic: ['Classic', 'Name on the left, navigation on the right.'],
	stacked: ['Stacked', 'An information bar above the name and navigation.'],
	centered: ['Centered', 'Name in the middle, navigation on its own row.'],
	actions: ['With actions', 'Name, navigation and actions in one row.'],
};
const FOOTER_INFO: Record<TTheme['footerLayout'], [string, string]> = {
	columns: ['Classic', 'Identity and links in several columns.'],
	compact: ['Compact', 'Identity and links on single rows.'],
	centered: ['Centered', 'Everything centered under the name.'],
};
const COLORS: { key: keyof TTheme['colors']; label: string; hint: string }[] = [
	{ key: 'accent', label: 'Accent', hint: 'Hover surfaces' },
	{ key: 'background', label: 'Background', hint: 'Page background, light mode' },
	{ key: 'foreground', label: 'Text', hint: 'Body text, light mode' },
	{ key: 'muted', label: 'Muted', hint: 'Quiet surfaces, light mode' },
];

function LayoutChoice<T extends string>({ name, values, info, value, onChange, disabled }: { name: string; values: readonly T[]; info: Record<T, [string, string]>; value: T; onChange: (value: T) => void; disabled: boolean }) {
	return (
		<div role="radiogroup" aria-label={name} className="grid gap-2 sm:grid-cols-2">
			{values.map((option) => (
				<button
					key={option}
					type="button"
					role="radio"
					aria-checked={value === option}
					disabled={disabled}
					onClick={() => onChange(option)}
					className={cn('rounded-md border p-3 text-left', value === option && 'border-primary ring-primary ring-1')}
				>
					<span className="block text-sm font-medium">{info[option][0]}</span>
					<span className="text-muted-foreground block text-xs">{info[option][1]}</span>
				</button>
			))}
		</div>
	);
}

function ThemeForm({ initial }: { initial: TTheme }) {
	const canManage = useCan('menu.appearance.manage');
	const [saved, setSaved] = useState(initial);
	const [theme, setTheme] = useState(initial);
	const save = useContentMutation('site', (data: TTheme) => siteApi.saveTheme(data));
	const dirty = JSON.stringify(theme) !== JSON.stringify(saved);
	const set = <K extends keyof TTheme>(key: K, value: TTheme[K]) => setTheme((prev) => ({ ...prev, [key]: value }));
	const setButton = (index: number, change: Partial<TTheme['headerButtons'][number]>) =>
		set('headerButtons', theme.headerButtons.map((button, i) => (i === index ? { ...button, ...change } : button)));

	const submit = () => {
		const parsed = themeSchema.safeParse(theme);
		if (!parsed.success) return toast.error(parsed.error.issues[0].message);

		save.mutate(parsed.data, {
			onSuccess: ({ data }) => {
				setSaved(data);
				setTheme(data);
				toast.success('Theme saved');
			},
			onError: toastMutationError,
		});
	};

	return (
		<div className="grid gap-4">
			<div className="grid items-start gap-4 xl:grid-cols-2">
				<SettingsCard title="Header">
					<LayoutChoice name="Header layout" values={HEADER_LAYOUTS} info={HEADER_INFO} value={theme.headerLayout} onChange={(value) => set('headerLayout', value)} disabled={!canManage} />
					<SwitchRow id="stickyHeader" label="Stays visible while scrolling" checked={theme.stickyHeader} onChange={(value) => set('stickyHeader', value)} disabled={!canManage} />
					<SwitchRow id="megaMenu" label="Allow mega menus" checked={theme.megaMenu} onChange={(value) => set('megaMenu', value)} disabled={!canManage} />
				</SettingsCard>

				<SettingsCard title="Footer">
					<LayoutChoice name="Footer layout" values={FOOTER_LAYOUTS} info={FOOTER_INFO} value={theme.footerLayout} onChange={(value) => set('footerLayout', value)} disabled={!canManage} />
					<SwitchRow id="showFooterMenu" label="Show the footer menu" checked={theme.showFooterMenu} onChange={(value) => set('showFooterMenu', value)} disabled={!canManage} />
					<div className="grid gap-2">
						<Label htmlFor="footerMenuColumns">Menu columns</Label>
						<Select value={String(theme.footerMenuColumns)} onValueChange={(value) => set('footerMenuColumns', Number(value))} disabled={!canManage}>
							<SelectTrigger id="footerMenuColumns">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{[1, 2, 3, 4].map((count) => (
									<SelectItem key={count} value={String(count)}>{count}</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<SwitchRow id="showFooterMap" label="Show a map (needs coordinates in Information)" checked={theme.showFooterMap} onChange={(value) => set('showFooterMap', value)} disabled={!canManage} />
					<SwitchRow id="showSocialLinks" label="Show social media links" checked={theme.showSocialLinks} onChange={(value) => set('showSocialLinks', value)} disabled={!canManage} />
					<SwitchRow id="showCopyright" label="Show the copyright line" checked={theme.showCopyright} onChange={(value) => set('showCopyright', value)} disabled={!canManage} />
					<div className="grid gap-2">
						<Label htmlFor="copyrightText">Copyright text</Label>
						<Input id="copyrightText" placeholder="Left blank: © year, website name" value={theme.copyrightText} onChange={(e) => set('copyrightText', e.target.value)} disabled={!canManage} />
					</div>
				</SettingsCard>

				<SettingsCard title="Header buttons" description={`Up to ${HEADER_BUTTON_LIMIT} buttons next to the navigation.`}>
					{theme.headerButtons.map((button, index) => (
						<div key={button.id} className="grid gap-2 rounded-md border p-3 sm:grid-cols-2">
							<Input aria-label={`Label of button ${index + 1}`} placeholder="Label" value={button.label} onChange={(e) => setButton(index, { label: e.target.value })} disabled={!canManage} />
							<Input aria-label={`Address of button ${index + 1}`} placeholder="/contact or https://…" value={button.url} onChange={(e) => setButton(index, { url: e.target.value })} disabled={!canManage} />
							<Select value={button.variant} onValueChange={(variant) => setButton(index, { variant: variant as typeof button.variant })} disabled={!canManage}>
								<SelectTrigger aria-label={`Style of button ${index + 1}`} className="capitalize">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{BUTTON_VARIANTS.map((variant) => (
										<SelectItem key={variant} value={variant} className="capitalize">{variant}</SelectItem>
									))}
								</SelectContent>
							</Select>
							<Select value={button.size} onValueChange={(size) => setButton(index, { size: size as typeof button.size })} disabled={!canManage}>
								<SelectTrigger aria-label={`Size of button ${index + 1}`}>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{BUTTON_SIZES.map((size) => (
										<SelectItem key={size} value={size}>{size === 'sm' ? 'Small' : size === 'lg' ? 'Large' : 'Normal'}</SelectItem>
									))}
								</SelectContent>
							</Select>
							<SwitchRow id={`newTab-${button.id}`} label="New tab" checked={button.newTab} onChange={(newTab) => setButton(index, { newTab })} disabled={!canManage} />
							{canManage && (
								<Button type="button" variant="ghost" size="sm" className="justify-self-end text-red-500" onClick={() => set('headerButtons', theme.headerButtons.filter((_, i) => i !== index))}>
									<Trash2 className="mr-1.5 size-4" />
									Remove
								</Button>
							)}
						</div>
					))}
					{canManage && theme.headerButtons.length < HEADER_BUTTON_LIMIT && (
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() =>
								set('headerButtons', [
									...theme.headerButtons,
									{ id: Math.random().toString(36).slice(2, 10), label: '', url: '', newTab: false, variant: 'default', size: 'sm' },
								])
							}
						>
							<Plus className="mr-1.5 size-4" />
							Add button
						</Button>
					)}
				</SettingsCard>

				<SettingsCard title="Colors" description="Only the public website changes. Leave a color blank to keep the default. The primary color is set above.">
					{COLORS.map(({ key, label, hint }) => (
						<div key={key} className="flex items-center gap-3">
							<input
								type="color"
								aria-label={`Pick ${label.toLowerCase()} color`}
								value={theme.colors[key] || '#888888'}
								onChange={(e) => set('colors', { ...theme.colors, [key]: e.target.value })}
								disabled={!canManage}
								className="size-9 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
							/>
							<div className="min-w-0 flex-1">
								<Label htmlFor={`color-${key}`}>{label}</Label>
								<p className="text-muted-foreground text-xs">{hint}</p>
							</div>
							<Input id={`color-${key}`} className="w-28" placeholder="Default" value={theme.colors[key]} onChange={(e) => set('colors', { ...theme.colors, [key]: e.target.value })} disabled={!canManage} />
						</div>
					))}
				</SettingsCard>
			</div>

			{canManage && (
				<div className="flex justify-end gap-2">
					<Button variant="outline" size="sm" disabled={!dirty || save.isPending} onClick={() => setTheme(saved)}>Reset</Button>
					<Button size="sm" disabled={!dirty || save.isPending} onClick={submit}>
						{save.isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
						Save theme
					</Button>
				</div>
			)}
		</div>
	);
}

export function ThemeSettings() {
	const { data, isError } = useTheme();

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Theme' }]}
				title="Theme"
				description="Layout of the header and footer, and the colors of your website."
			/>
			<div className="mb-4">
				<AppearanceForm />
			</div>
			{data ? <ThemeForm initial={data.data} /> : isError ? <p className="text-muted-foreground text-sm">The theme could not be loaded.</p> : <Skeleton className="h-96 w-full" />}
		</>
	);
}
