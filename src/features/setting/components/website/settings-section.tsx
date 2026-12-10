'use client';

import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthContext } from '@/contexts/auth-context';
import { updateSettingSchema, type TSetting, type TUpdateSettingRequest } from '@/contracts';
import { useSettings, useUpdateSettings } from '@/features/setting/hooks/use-setting';

export function useCanManageSettings() {
	const { role, permissions } = useAuthContext();

	return role === 'admin' || (permissions ?? []).includes('menu.settings.manage');
}

type TSettingsSectionProps = {
	/** The settings this form edits, and no others: what it leaves out is not overwritten */
	pick: (settings: TSetting) => TUpdateSettingRequest;
	/** Runs before saving, for files that have to be uploaded first. Returns `null` to stop */
	prepare?: (values: TUpdateSettingRequest) => Promise<TUpdateSettingRequest | null>;
	busy?: boolean;
	children: (props: { form: UseFormReturn<TUpdateSettingRequest>; disabled: boolean; settings: TSetting }) => React.ReactNode;
};

/** One part of the application settings with its own save button */
export function SettingsSection({ pick, prepare, busy, children }: TSettingsSectionProps) {
	const { data } = useSettings();
	const settings = data?.data;
	const canManage = useCanManageSettings();
	const update = useUpdateSettings();
	const form = useForm<TUpdateSettingRequest>({
		resolver: zodResolver(updateSettingSchema),
		values: settings ? pick(settings) : undefined,
	});
	const isSaving = update.isPending || !!busy;

	if (!settings) return <Skeleton className="h-48 w-full" />;

	const submit = async (values: TUpdateSettingRequest) => {
		const ready = prepare ? await prepare(values) : values;
		if (!ready) return;

		update.mutate(ready, {
			onSuccess: () => toast.success('Settings saved'),
			onError: (error) => toast.error('Failed to save settings', { description: error.message }),
		});
	};

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(submit)} className="space-y-4">
				{children({ form, settings, disabled: !canManage || isSaving })}
				{canManage ? (
					<div className="flex justify-end">
						<Button type="submit" size="sm" disabled={isSaving}>
							{isSaving && <Loader2 className="mr-1.5 size-4 animate-spin" />}
							Save
						</Button>
					</div>
				) : (
					<p className="text-muted-foreground text-sm">Changing these needs access to Settings.</p>
				)}
			</form>
		</Form>
	);
}
