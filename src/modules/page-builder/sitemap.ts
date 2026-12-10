import type { TModuleSitemap } from '@/types/site';
import { getSitemapPaths } from '@/modules/page-builder/ui/apis/site.api';

const sitemap: TModuleSitemap = async (appUrl) =>
	(await getSitemapPaths()).map((item) => ({
		url: `${appUrl}${item.path}`,
		lastModified: new Date(`${item.updated_at.replace(' ', 'T')}${/Z|[+-]\d\d:?\d\d$/.test(item.updated_at) ? '' : 'Z'}`),
	}));

export default sitemap;
