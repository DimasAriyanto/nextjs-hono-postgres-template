import { cache } from 'react';
import type { Metadata, ResolvingMetadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import { AppLayout } from '@/layouts/app-layout';
import { getSettings } from '@/features/setting/apis/setting.api';
import { getReadableForeground } from '@/libs/color';
import { MODULE_SITE } from '@/modules/_generated/site';
import type { TContentLocale } from '@/contracts';
import type { TSiteColors } from '@/types/site';

// What a module adds around the public pages; `null` without one
const loadSite = cache(async () => (MODULE_SITE ? MODULE_SITE(await getLocale()) : null));

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
	const metadata = (await loadSite())?.metadata ?? {};
	const { openGraph, twitter } = await parent;

	// Next replaces these objects instead of merging them, so keep what the root layout set
	return {
		...metadata,
		...(metadata.openGraph && { openGraph: { ...openGraph, ...JSON.parse(JSON.stringify(metadata.openGraph)) } }),
		...(metadata.twitter && { twitter: { ...twitter, ...JSON.parse(JSON.stringify(metadata.twitter)) } as Metadata['twitter'] }),
	};
}

/** The colors are validated hex values, so they are safe to put in a style tag */
function colorStyles({ primary, accent, background, foreground, muted }: TSiteColors) {
	const pair = (name: string, hex: string) => (hex ? `--${name}:${hex};--${name}-foreground:${getReadableForeground(hex)};` : '');
	const both = pair('primary', primary);
	// Backgrounds and text would break the dark theme, so they only apply to the light one
	const light = [pair('accent', accent), background && `--background:${background};`, foreground && `--foreground:${foreground};`, muted && `--muted:${muted};`]
		.filter(Boolean)
		.join('');

	return [both && `:root,.dark{${both}}`, light && `:root:not(.dark){${light}}`].filter(Boolean).join('');
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const locale = await getLocale();
	const [{ data: settings }, site] = await Promise.all([getSettings(locale as TContentLocale), loadSite()]);
	const styles = site ? colorStyles(site.colors) : '';

	return (
		<NextIntlClientProvider>
			{styles && <style dangerouslySetInnerHTML={{ __html: styles }} />}
			<AppLayout settings={settings} header={site?.header} footer={site?.footer}>
				{children}
			</AppLayout>
		</NextIntlClientProvider>
	);
}
