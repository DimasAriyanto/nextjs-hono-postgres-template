/** Shapes the public header, footer, colors and default metadata with what was set up here */
import { isContentLocale, DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import type { TModuleSite } from '@/types/site';
import { getPublicSite } from '@/modules/page-builder/ui/apis/site.api';

const site: TModuleSite = async (locale) => {
	try {
		const language = isContentLocale(locale) ? locale : DEFAULT_CONTENT_LOCALE;
		const data = await getPublicSite(language);
		const posts = { id: '/posts', title: language === 'en' ? 'News' : 'Berita', description: '', href: '/posts', newTab: false, mega: false, children: [] };

		return data && { ...data, header: { ...data.header, defaultLinks: [posts] } };
	} catch (error) {
		// The site stays readable with its built-in header and footer
		console.error('Could not load the website settings', error);
		return null;
	}
};

export default site;
