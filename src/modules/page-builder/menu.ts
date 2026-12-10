import { Download, GalleryHorizontalEnd, Images, Newspaper, PanelsTopLeft, Tags } from 'lucide-react';
import type { TModuleMenuItem } from '@/types/module';

const base = '/gundala-admin/d';
const website = { area: 'website', group: 'Content' } as const;

const menu: TModuleMenuItem[] = [
	{ ...website, title: 'Posts', url: `${base}/posts`, icon: Newspaper, permission: 'menu.post.view' },
	{ ...website, title: 'Categories', url: `${base}/post-categories`, icon: Tags, permission: 'menu.post.view' },
	{ ...website, title: 'Pages', url: `${base}/page-builder`, icon: PanelsTopLeft, permission: 'menu.page.view' },
	{ ...website, title: 'Media Library', url: `${base}/media`, icon: Images, permission: 'menu.media.view' },
	{ ...website, title: 'Galleries', url: `${base}/albums`, icon: GalleryHorizontalEnd, permission: 'menu.album.view' },
	{ ...website, title: 'Download Center', url: `${base}/downloads`, icon: Download, permission: 'menu.download.view' },
];

export default menu;
