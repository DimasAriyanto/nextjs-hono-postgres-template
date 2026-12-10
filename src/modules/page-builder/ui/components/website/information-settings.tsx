'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { SOCIAL_PLATFORMS } from '@/components/social-platforms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { updateSettingSchema, type TSetting } from '@/contracts';
import { useSettings, useUpdateSettings } from '@/features/setting/hooks/use-setting';
import { getErrorMessage } from '@/libs/toast';
import { informationSchema, type TInformation } from '@/modules/page-builder/site-contracts';
import * as siteApi from '@/modules/page-builder/ui/apis/site.api';
import { useCan, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { useInformation } from '@/modules/page-builder/ui/hooks/use-site';
import { ImageField } from '../editor/fields';
import { SettingsCard } from './settings-card';

/** Stored with the application settings, so Settings and this page always agree */
const toCore = (settings: TSetting) => ({
	app_name: settings.app_name,
	description: settings.description ?? '',
	logo_url: settings.logo_url ?? '',
	contact_email: settings.contact_email ?? '',
	contact_phone: settings.contact_phone ?? '',
	address: settings.address ?? '',
	social_links: settings.social_links,
});

function Field({ id, label, value, onChange, disabled, long, placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; disabled: boolean; long?: boolean; placeholder?: string }) {
	return (
		<div className="grid gap-2">
			<Label htmlFor={id}>{label}</Label>
			{long ? (
				<Textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder={placeholder} />
			) : (
				<Input id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} placeholder={placeholder} />
			)}
		</div>
	);
}

function InformationForm({ settings, initial }: { settings: TSetting; initial: TInformation }) {
	const canWebsite = useCan('menu.appearance.manage');
	const canSettings = useCan('menu.settings.manage');
	const [core, setCore] = useState(() => toCore(settings));
	const [extra, setExtra] = useState(initial);
	const saveCore = useUpdateSettings();
	const saveExtra = useContentMutation('site', (data: TInformation) => siteApi.saveInformation(data));
	const busy = saveCore.isPending || saveExtra.isPending;
	const setC = <K extends keyof typeof core>(key: K, value: (typeof core)[K]) => setCore((prev) => ({ ...prev, [key]: value }));
	const setE = <K extends keyof TInformation>(key: K, value: TInformation[K]) => setExtra((prev) => ({ ...prev, [key]: value }));
	const setSocial = (index: number, change: Partial<(typeof core.social_links)[number]>) =>
		setC('social_links', core.social_links.map((link, i) => (i === index ? { ...link, ...change } : link)));

	const submit = async (event: React.FormEvent) => {
		event.preventDefault();
		const parsedCore = updateSettingSchema.safeParse(core);
		const parsedExtra = informationSchema.safeParse(extra);
		if (canSettings && !parsedCore.success) return toast.error(parsedCore.error.issues[0].message);
		if (canWebsite && !parsedExtra.success) return toast.error(parsedExtra.error.issues[0].message);

		try {
			if (canSettings) await saveCore.mutateAsync(core);
			if (canWebsite) await saveExtra.mutateAsync(extra);
			toast.success('Information saved');
		} catch (error) {
			toast.error(getErrorMessage(error));
		}
	};

	return (
		<form onSubmit={submit} noValidate className="grid gap-4">
			{!canSettings && <p className="text-muted-foreground text-sm">The fields shared with Settings can only be changed with access to Settings.</p>}
			<div className="grid items-start gap-4 xl:grid-cols-2">
				<SettingsCard title="Identity">
					<Field id="app_name" label="Website name" value={core.app_name} onChange={(value) => setC('app_name', value)} disabled={!canSettings} />
					<Field id="legalName" label="Legal name" value={extra.legalName} onChange={(value) => setE('legalName', value)} disabled={!canWebsite} />
					<Field id="tagline" label="Tagline" value={extra.tagline} onChange={(value) => setE('tagline', value)} disabled={!canWebsite} />
					<Field id="description" label="Description" long value={core.description} onChange={(value) => setC('description', value)} disabled={!canSettings} />
					{canSettings && <ImageField label="Logo" value={core.logo_url} onChange={(value) => setC('logo_url', value)} />}
					{canWebsite && <ImageField label="Browser tab icon (favicon)" value={extra.faviconUrl} onChange={(value) => setE('faviconUrl', value)} />}
				</SettingsCard>

				<SettingsCard title="Contact">
					<Field id="contact_email" label="Email" value={core.contact_email} onChange={(value) => setC('contact_email', value)} disabled={!canSettings} />
					<Field id="contact_phone" label="Phone and WhatsApp" value={core.contact_phone} onChange={(value) => setC('contact_phone', value)} disabled={!canSettings} />
					<Field id="address" label="Street address" long value={core.address} onChange={(value) => setC('address', value)} disabled={!canSettings} />
					<div className="grid gap-4 sm:grid-cols-2">
						<Field id="city" label="City" value={extra.city} onChange={(value) => setE('city', value)} disabled={!canWebsite} />
						<Field id="province" label="Province" value={extra.province} onChange={(value) => setE('province', value)} disabled={!canWebsite} />
						<Field id="postalCode" label="Postal code" value={extra.postalCode} onChange={(value) => setE('postalCode', value)} disabled={!canWebsite} />
						<Field id="country" label="Country" value={extra.country} onChange={(value) => setE('country', value)} disabled={!canWebsite} />
						<Field id="latitude" label="Latitude" placeholder="-6.2" value={extra.latitude} onChange={(value) => setE('latitude', value)} disabled={!canWebsite} />
						<Field id="longitude" label="Longitude" placeholder="106.8" value={extra.longitude} onChange={(value) => setE('longitude', value)} disabled={!canWebsite} />
					</div>
				</SettingsCard>

				<SettingsCard title="Social media">
					{core.social_links.map((link, index) => (
						<div key={index} className="flex gap-2">
							<Select value={link.platform} onValueChange={(platform) => setSocial(index, { platform })} disabled={!canSettings}>
								<SelectTrigger className="w-40" aria-label={`Platform ${index + 1}`}>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{SOCIAL_PLATFORMS.map((platform) => (
										<SelectItem key={platform.value} value={platform.value}>{platform.label}</SelectItem>
									))}
								</SelectContent>
							</Select>
							<Input aria-label={`Address ${index + 1}`} value={link.url} onChange={(e) => setSocial(index, { url: e.target.value })} disabled={!canSettings} />
							{canSettings && (
								<Button type="button" variant="ghost" size="sm" className="size-9 shrink-0 p-0 text-red-500" aria-label={`Remove account ${index + 1}`} onClick={() => setC('social_links', core.social_links.filter((_, i) => i !== index))}>
									<Trash2 className="size-4" />
								</Button>
							)}
						</div>
					))}
					{canSettings && (
						<Button type="button" variant="outline" size="sm" onClick={() => setC('social_links', [...core.social_links, { platform: 'instagram', url: '' }])}>
							<Plus className="mr-1.5 size-4" />
							Add account
						</Button>
					)}
				</SettingsCard>

				<SettingsCard title="More settings" description="Opening hours, the map on the contact page, about and legal texts, and analytics.">
					<Button variant="outline" size="sm" asChild className="w-fit">
						<Link href="/gundala-admin/d/settings">Open Settings</Link>
					</Button>
				</SettingsCard>
			</div>

			{(canSettings || canWebsite) && (
				<div className="flex justify-end">
					<Button type="submit" size="sm" disabled={busy}>
						{busy && <Loader2 className="mr-1.5 size-4 animate-spin" />}
						Save information
					</Button>
				</div>
			)}
		</form>
	);
}

export function InformationSettings() {
	const settings = useSettings();
	const information = useInformation();

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Information' }]}
				title="Information"
				description="Who you are and how visitors can reach you."
			/>
			{settings.data && information.data ? (
				<InformationForm settings={settings.data.data} initial={information.data.data} />
			) : settings.isError || information.isError ? (
				<p className="text-muted-foreground text-sm">The information could not be loaded.</p>
			) : (
				<Skeleton className="h-96 w-full" />
			)}
		</>
	);
}
