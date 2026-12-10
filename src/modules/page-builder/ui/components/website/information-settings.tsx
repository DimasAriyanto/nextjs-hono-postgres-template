'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ContactSocialForm } from '@/features/setting/components/website';
import { toastMutationError } from '@/libs/toast';
import { informationSchema, type TInformation } from '@/modules/page-builder/site-contracts';
import * as siteApi from '@/modules/page-builder/ui/apis/site.api';
import { useCan, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { useInformation } from '@/modules/page-builder/ui/hooks/use-site';
import { ImageField } from '../editor/fields';
import { SettingsCard } from './settings-card';

function Field({ id, label, value, onChange, disabled, placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; disabled: boolean; placeholder?: string }) {
	return (
		<div className="grid gap-2">
			<Label htmlFor={id}>{label}</Label>
			<Input id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder={placeholder} />
		</div>
	);
}

function InformationForm({ initial }: { initial: TInformation }) {
	const canManage = useCan('menu.appearance.manage');
	const [values, setValues] = useState(initial);
	const save = useContentMutation('site', (data: TInformation) => siteApi.saveInformation(data));
	const set = <K extends keyof TInformation>(key: K, value: TInformation[K]) => setValues((prev) => ({ ...prev, [key]: value }));

	const submit = (event: React.FormEvent) => {
		event.preventDefault();
		const parsed = informationSchema.safeParse(values);
		if (!parsed.success) return toast.error(parsed.error.issues[0].message);

		save.mutate(parsed.data, { onSuccess: () => toast.success('Information saved'), onError: toastMutationError });
	};

	const field = (key: keyof TInformation, label: string, placeholder?: string) => (
		<Field id={key} label={label} placeholder={placeholder} value={values[key]} onChange={(value) => set(key, value)} disabled={!canManage} />
	);

	return (
		<form onSubmit={submit} noValidate className="grid gap-4">
			<div className="grid items-start gap-4 xl:grid-cols-2">
				<SettingsCard title="Identity">
					{field('legalName', 'Legal name')}
					{field('tagline', 'Tagline')}
					{canManage && <ImageField label="Browser tab icon (favicon)" value={values.faviconUrl} onChange={(value) => set('faviconUrl', value)} />}
				</SettingsCard>

				<SettingsCard title="Location">
					<div className="grid gap-4 sm:grid-cols-2">
						{field('city', 'City')}
						{field('province', 'Province')}
						{field('postalCode', 'Postal code')}
						{field('country', 'Country')}
						{field('latitude', 'Latitude', '-6.2')}
						{field('longitude', 'Longitude', '106.8')}
					</div>
				</SettingsCard>
			</div>

			{canManage && (
				<div className="flex justify-end">
					<Button type="submit" size="sm" disabled={save.isPending}>
						{save.isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
						Save information
					</Button>
				</div>
			)}
		</form>
	);
}

export function InformationSettings() {
	const information = useInformation();

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Information' }]}
				title="Information"
				description="Who you are and how visitors can reach you."
			/>
			<p className="text-muted-foreground mb-4 text-sm">
				Name, logo, email, phone, address and opening hours are part of the business profile in{' '}
				<Link href="/gundala-admin/d/settings" className="underline">
					Settings
				</Link>
				.
			</p>
			{information.data ? (
				<InformationForm initial={information.data.data} />
			) : information.isError ? (
				<p className="text-muted-foreground text-sm">The information could not be loaded.</p>
			) : (
				<Skeleton className="h-96 w-full" />
			)}
			<div className="mt-6">
				<ContactSocialForm />
			</div>
		</>
	);
}
