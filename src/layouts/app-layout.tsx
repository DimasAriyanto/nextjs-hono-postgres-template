'use client';

import { AppHeader } from '@/layouts/app-layout-components/app-header';
import { AppFooter } from '@/layouts/app-layout-components/app-footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { ErrorScreen } from '@/components/error-screen';
import { ErrorContent } from '@/components/error-content';
import { ErrorBoundaries } from '@/providers/error-provider';
import type { TSetting } from '@/contracts';
import type { TSiteFooter, TSiteHeader } from '@/types/site';
import type { PropsWithChildren } from 'react';

interface AppLayoutProps extends PropsWithChildren {
	settings: TSetting;
	/** From a module; without them the built-in header and footer show */
	header?: TSiteHeader;
	footer?: TSiteFooter;
	/** Overrides the number of the chat button */
	whatsapp?: string;
}

export const AppLayout = ({ children, settings, header, footer, whatsapp, ...props }: AppLayoutProps) => {
	return (
		<ErrorBoundaries ErrorContent={ErrorScreen}>
			<div className="flex min-h-screen flex-col">
				<AppHeader settings={settings} site={header} />

				<main className="flex-1" {...props}>
					<ErrorBoundaries ErrorContent={ErrorContent}>{children}</ErrorBoundaries>
				</main>

				<AppFooter settings={settings} site={footer} />

				<WhatsAppButton
					enabled={settings.whatsapp_enabled}
					phone={whatsapp || settings.contact_phone}
					name={settings.app_name}
					welcomeMessage={settings.whatsapp_welcome_message || undefined}
					greetings={settings.whatsapp_greetings?.length ? settings.whatsapp_greetings : undefined}
					quickReplies={settings.whatsapp_quick_replies?.length ? settings.whatsapp_quick_replies : undefined}
				/>
			</div>
		</ErrorBoundaries>
	);
};
