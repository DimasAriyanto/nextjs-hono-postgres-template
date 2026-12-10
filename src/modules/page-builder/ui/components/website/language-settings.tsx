'use client';

import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CONTENT_LOCALES } from '@/contracts';
import { useSettings, useUpdateSettings } from '@/features/setting/hooks/use-setting';
import { toastMutationError } from '@/libs/toast';
import { useCan } from '@/modules/page-builder/ui/hooks/use-content';
import { LOCALE_LABELS } from '../shared';
import { SettingsCard, SwitchRow } from './settings-card';

export function LanguageSettings() {
	const canManage = useCan('menu.settings.manage');
	const { data } = useSettings();
	const save = useUpdateSettings();
	const settings = data?.data;
	const options = { onSuccess: () => toast.success('Language settings saved'), onError: toastMutationError };

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Languages' }]}
				title="Languages"
				description="Which language visitors get first, and whether they can switch."
			/>
			{!settings ? (
				<Skeleton className="h-48 w-full" />
			) : (
				<div className="grid gap-4">
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Language</TableHead>
									<TableHead>Code</TableHead>
									<TableHead>Default</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{CONTENT_LOCALES.map((locale) => (
									<TableRow key={locale}>
										<TableCell className="font-medium">{LOCALE_LABELS[locale]}</TableCell>
										<TableCell className="uppercase">{locale}</TableCell>
										<TableCell>
											{settings.default_content_locale === locale ? (
												<Badge variant="secondary">Default</Badge>
											) : (
												<Button variant="outline" size="sm" disabled={!canManage || save.isPending} onClick={() => save.mutate({ default_content_locale: locale }, options)}>
													Make default
												</Button>
											)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
					<SettingsCard title="Language switcher">
						<SwitchRow
							id="language_switcher_enabled"
							label="Visitors can switch language in the header"
							checked={settings.language_switcher_enabled}
							disabled={!canManage || save.isPending}
							onChange={(checked) => save.mutate({ language_switcher_enabled: checked }, options)}
						/>
					</SettingsCard>
					{!canManage && <p className="text-muted-foreground text-sm">Changing these needs access to Settings.</p>}
				</div>
			)}
		</>
	);
}
