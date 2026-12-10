/** Fills the site's front door (`/`). Without a published home page the app opens the admin instead */
import { cache } from 'react';
import { getContentLocale } from '@/features/setting/apis/get-content-locale';
import type { TModuleHome } from '@/types/module';
import { getPublicHomePage } from '@/modules/page-builder/ui/apis/page.api';
import { PageRenderer } from '@/modules/page-builder/ui/components/page-renderer';

const home: TModuleHome = cache(async () => {
	const page = await getPublicHomePage(await getContentLocale());
	if (!page) return null;

	return {
		// The site name stays the title of the front page
		metadata: { description: page.seo_description ?? undefined, alternates: { canonical: '/' } },
		content: <PageRenderer document={page.document} data={page.blocks} />,
	};
});

export default home;
