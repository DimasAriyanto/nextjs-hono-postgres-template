'use client';

import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CONTENT_LOCALES } from '@/contracts';
import { useSettings, useUpdateSettings } from '@/features/setting/hooks/use-setting';
import { toastMutationError } from '@/libs/toast';
import { CONTENT_LOCALE_LABELS } from '../tabs/content-locale-switcher';
import { useCanManageSettings } from './settings-section';

export function LanguageSettings() {
	const canManage = useCanManageSettings();
	const { data } = useSettings();
	const save = useUpdateSettings();
	const settings = data?.data;
	const options = { onSuccess: () => toast.success('Language settings saved'), onError: toastMutationError };

	if (!settings) return <Skeleton className="h-48 w-full" />;

	return (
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
								<TableCell className="font-medium">{CONTENT_LOCALE_LABELS[locale]}</TableCell>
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
			<Card>
				<CardContent className="flex items-center justify-between gap-4 pt-6">
					<Label htmlFor="language_switcher_enabled">Visitors can switch language in the header</Label>
					<Switch
						id="language_switcher_enabled"
						checked={settings.language_switcher_enabled}
						disabled={!canManage || save.isPending}
						onCheckedChange={(checked) => save.mutate({ language_switcher_enabled: checked }, options)}
					/>
				</CardContent>
			</Card>
			{!canManage && <p className="text-muted-foreground text-sm">Changing these needs access to Settings.</p>}
		</div>
	);
}
