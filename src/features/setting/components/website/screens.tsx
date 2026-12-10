'use client';

import { PageHeader } from '@/components/page-header';
import { AppearanceForm } from './appearance-form';
import { ContactSocialForm } from './contact-social-form';
import { LanguageSettings } from './language-settings';
import { SharingForm } from './sharing-form';

/**
 * The website part of the application settings, one screen each. A module with a richer screen
 * for the same subject embeds the form and takes over the sidebar entry.
 */
function Screen({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
	return (
		<>
			<PageHeader breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: title }]} title={title} description={description} />
			{children}
		</>
	);
}

export const AppearanceScreen = () => (
	<Screen title="Appearance" description="The color of your website and admin.">
		<AppearanceForm />
	</Screen>
);

export const ContactSocialScreen = () => (
	<Screen title="Contact & Social" description="How visitors can find and reach you.">
		<ContactSocialForm />
	</Screen>
);

export const SharingScreen = () => (
	<Screen title="Analytics & Sharing" description="Link previews, analytics and search console.">
		<SharingForm />
	</Screen>
);

export const LanguagesScreen = () => (
	<Screen title="Languages" description="Which language visitors get first, and whether they can switch.">
		<LanguageSettings />
	</Screen>
);
