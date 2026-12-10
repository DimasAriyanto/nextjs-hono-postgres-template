/** Shapes the public header, footer, colors and default metadata with what was set up here */
import { isContentLocale, DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import type { TModuleSite } from '@/types/site';
import { getPublicSite } from '@/modules/page-builder/ui/apis/site.api';

const site: TModuleSite = async (locale) => {
	try {
		const language = isContentLocale(locale) ? locale : DEFAULT_CONTENT_LOCALE;
		const data = await getPublicSite(language);
		const en = language === 'en';
		const link = (href: string, title: string) => ({ id: href, title, description: '', href, newTab: false, mega: false, children: [] });
		const defaultLinks = [link('/posts', en ? 'News' : 'Berita'), link('/galleries', en ? 'Gallery' : 'Galeri')];

		return data && { ...data, header: { ...data.header, defaultLinks } };
	} catch (error) {
		// The site stays readable with its built-in header and footer
		console.error('Could not load the website settings', error);
		return null;
	}
};

export default site;
