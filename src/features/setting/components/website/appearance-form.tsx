'use client';

import { SettingsSection } from './settings-section';
import { AppearanceFields } from './appearance-fields';

/** The brand color, used by the public website and the admin alike */
export function AppearanceForm() {
	return (
		<SettingsSection pick={(settings) => ({ primary_color: settings.primary_color ?? '' })}>
			{({ form, disabled }) => <AppearanceFields form={form} isSaving={disabled} />}
		</SettingsSection>
	);
}
