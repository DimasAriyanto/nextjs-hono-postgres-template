import { isEmbeddableMapsUrl, translatedText } from '@/contracts';
import { settingService } from '@/server/services/setting.service';
import { ConflictError, NotFoundError } from '@/server/errors';
import { DEFAULT_CONTENT_LOCALE } from '@/i18n/config';
import { blankToNull } from '@/libs/string';
import type { TSite, TSiteLink } from '@/types/site';
import {
	DEFAULT_INFORMATION,
	DEFAULT_THEME,
	informationSchema,
	themeSchema,
	type TCreateMenuGroupRequest,
	type TInformation,
	type TMenuItem,
	type TMenuPlacement,
	type TMenuReference,
	type TSaveMenuItemsRequest,
	type TSaveSeoRequest,
	type TSeoEntry,
	type TSeoFields,
	type TSeoTargetType,
	type TSitemapPath,
	type TTheme,
	type TUpdateMenuGroupRequest,
} from '../site-contracts';
import { menuRepository, seoRepository, siteSettingRepository, targetRepository } from './site-repository';

// ---------- addresses ----------

const pagePath = (page: { slug: string; is_home: boolean }) => (page.is_home ? '/' : `/${page.slug}`);
const entryPath = (entry: { type: string; slug: string; is_home: boolean }) => (entry.type === 'post' ? `/posts/${entry.slug}` : pagePath(entry));
const categoryPath = (slug: string) => `/posts?category=${encodeURIComponent(slug)}`;

// ---------- menus ----------

async function findGroup(id: string) {
	const group = await menuRepository.findById(id);
	if (!group) throw new NotFoundError('Menu group');

	return group;
}

async function assertFreePlacement(locale: string, placement: string, excludeId?: string) {
	if (await menuRepository.findByPlacement(locale, placement, excludeId)) {
		throw new ConflictError('Another menu of this language already sits there');
	}
}

export const menuService = {
	getAll: () => menuRepository.findAll(),
	getById: findGroup,

	async create(data: TCreateMenuGroupRequest & { created_by?: string }) {
		await assertFreePlacement(data.locale, data.placement);

		return menuRepository.create({ ...data, description: blankToNull(data.description), items: [], updated_by: data.created_by });
	},

	async update(id: string, data: TUpdateMenuGroupRequest & { updated_by?: string }) {
		const current = await findGroup(id);
		await assertFreePlacement(data.locale ?? current.locale, data.placement ?? current.placement, id);

		return menuRepository.update(id, { ...data, description: data.description === undefined ? undefined : blankToNull(data.description) });
	},

	async saveItems(id: string, data: TSaveMenuItemsRequest, userId?: string) {
		await findGroup(id);
		const saved = await menuRepository.saveItems(id, data.revision, data.items, userId);
		if (!saved) throw new ConflictError('This menu was changed somewhere else. Reload it before saving.');

		return saved;
	},

	async remove(id: string) {
		await findGroup(id);
		await menuRepository.delete(id);
	},

	/** What an item of this language can link to */
	async references(type: 'page' | 'post' | 'category', locale: string): Promise<TMenuReference[]> {
		if (type === 'category') {
			const categories = await targetRepository.categories();

			return categories
				.filter((item) => item.locale === locale)
				.map((item) => ({ id: item.id, title: item.name, url: categoryPath(item.slug) }));
		}

		const entries = await targetRepository.entries();

		return entries
			.filter((item) => item.type === type && item.locale === locale)
			.map((item) => ({ id: item.id, title: item.title, url: entryPath(item) }));
	},
};

/** Turns stored items into links. An item whose target is not public is left out, with what is under it */
function resolveItems(items: TMenuItem[], urls: Map<string, string>, megaMenu: boolean): TSiteLink[] {
	return items.flatMap((item) => {
		if (!item.visible) return [];

		const href = item.link_type === 'heading' ? null : item.link_type === 'custom' ? item.url || null : (urls.get(item.target_id!) ?? undefined);
		if (href === undefined) return [];

		const children = resolveItems(item.children, urls, megaMenu);
		// A heading with nothing under it, or a link without an address, leads nowhere
		if (href === null && children.length === 0) return [];

		return [{ id: item.id, title: item.title, description: item.description, href, newTab: item.new_tab, mega: megaMenu && item.submenu === 'mega', children }];
	});
}

// ---------- theme and information ----------

export const siteSettingService = {
	async theme(): Promise<TTheme> {
		const stored = themeSchema.safeParse(await siteSettingRepository.get('theme'));

		return stored.success ? stored.data : DEFAULT_THEME;
	},

	async saveTheme(theme: TTheme, userId?: string) {
		await siteSettingRepository.set('theme', theme, userId);

		return theme;
	},

	async information(): Promise<TInformation> {
		const stored = informationSchema.safeParse(await siteSettingRepository.get('information'));

		return stored.success ? stored.data : DEFAULT_INFORMATION;
	},

	async saveInformation(information: TInformation, userId?: string) {
		await siteSettingRepository.set('information', information, userId);

		return information;
	},
};

// ---------- SEO ----------

export const seoService = {
	async getAll(): Promise<TSeoEntry[]> {
		const [rows, entries] = await Promise.all([seoRepository.findAll(), targetRepository.entries()]);
		const titles = new Map(entries.map((entry) => [entry.id, entry.title]));

		return rows.map(({ fields, target_id, target_type, id, locale, updated_at }) => ({
			...fields,
			id,
			locale,
			updated_at,
			target_type: target_type as TSeoTargetType,
			target_id: target_id || null,
			target_title: target_type === 'global' ? 'Whole website' : (titles.get(target_id) ?? 'Deleted content'),
		}));
	},

	async save({ locale, target_type, target_id, ...fields }: TSaveSeoRequest, userId?: string) {
		if (target_id) {
			const entries = await targetRepository.entries();
			if (!entries.some((entry) => entry.id === target_id && entry.type === target_type && entry.locale === locale)) {
				throw new ConflictError('Choose content of the same language');
			}
		}

		return seoRepository.save(locale, target_type, target_id ?? '', fields, userId);
	},

	async remove(id: string) {
		if (!(await seoRepository.findById(id))) throw new NotFoundError('SEO settings');
		await seoRepository.delete(id);
	},
};

/**
 * What applies to one page or post: its own settings, with the blanks filled by the global ones.
 * Titles are not inherited, or every page would carry the same one
 */
export async function resolveSeo(locale: string, type: 'page' | 'post', targetId: string): Promise<TSeoFields | null> {
	const [own, global] = await Promise.all([seoRepository.find(locale, type, targetId), seoRepository.find(locale, 'global')]);
	if (!own && !global) return null;

	const base: TSeoFields = own?.fields ?? {
		meta_title: '',
		meta_description: '',
		keywords: '',
		canonical_url: '',
		og_title: '',
		og_description: '',
		twitter_title: '',
		twitter_description: '',
		indexable: true,
		followable: true,
	};

	return {
		...base,
		keywords: base.keywords || (global?.fields.keywords ?? ''),
		indexable: base.indexable && (global?.fields.indexable ?? true),
		followable: base.followable && (global?.fields.followable ?? true),
	};
}

// ---------- the public site ----------

function globalMetadata(fields: TSeoFields | undefined, faviconUrl: string): TSite['metadata'] {
	const metadata: TSite['metadata'] = {};
	if (faviconUrl) metadata.icons = { icon: faviconUrl };
	if (!fields) return metadata;

	if (fields.meta_description) metadata.description = fields.meta_description;
	if (fields.keywords) metadata.keywords = fields.keywords;
	if (fields.og_title || fields.og_description) {
		metadata.openGraph = { title: fields.og_title || undefined, description: fields.og_description || undefined, type: 'website' };
	}
	if (fields.twitter_title || fields.twitter_description) {
		metadata.twitter = { title: fields.twitter_title || undefined, description: fields.twitter_description || undefined };
	}
	if (!fields.indexable || !fields.followable) metadata.robots = { index: fields.indexable, follow: fields.followable };

	return metadata;
}

export const siteService = {
	/** Everything around the content of a public page */
	async chrome(locale: string = DEFAULT_CONTENT_LOCALE): Promise<TSite> {
		const [groups, theme, information, entries, categories, globalSeo, settings] = await Promise.all([
			menuRepository.findAll(),
			siteSettingService.theme(),
			siteSettingService.information(),
			targetRepository.liveEntries(),
			targetRepository.categories(),
			seoRepository.find(locale, 'global'),
			settingService.getSettings(),
		]);

		const urls = new Map<string, string>([
			...entries.map((entry) => [entry.id, entryPath(entry)] as const),
			...categories.filter((item) => item.is_active).map((item) => [item.id, categoryPath(item.slug)] as const),
		]);

		// The visitor's language, else the default one
		const menu = (placement: TMenuPlacement) => {
			const group =
				groups.find((item) => item.is_active && item.placement === placement && item.locale === locale) ??
				groups.find((item) => item.is_active && item.placement === placement && item.locale === DEFAULT_CONTENT_LOCALE);

			return group ? resolveItems(group.items, urls, theme.megaMenu) : [];
		};

		const text = (base: string, versions: Parameters<typeof translatedText>[1]) => translatedText(base, versions, locale, settings.default_content_locale);
		const tagline = text(information.tagline, information.taglineTranslations);

		const mapsUrl = settings.maps_url ?? '';
		const phones = [
			{ kind: 'phone' as const, number: information.phone2, extension: information.phone2Extension },
			{ kind: 'mobile' as const, number: information.mobile, extension: '' },
			{ kind: 'whatsapp' as const, number: information.whatsapp, extension: '' },
		].filter((phone) => phone.number);

		return {
			header: {
				layout: theme.headerLayout,
				sticky: theme.stickyHeader,
				main: menu('header-main'),
				secondary: menu('header-secondary'),
				buttons: theme.headerButtons.filter((button) => button.url).map(({ labels, ...button }) => ({ ...button, label: text(button.label, labels) })),
				tagline,
				phoneExtension: information.phoneExtension,
			},
			footer: {
				layout: theme.footerLayout,
				showMenu: theme.showFooterMenu,
				menuColumns: theme.footerMenuColumns,
				main: menu('footer-main'),
				secondary: menu('footer-secondary'),
				showSocialLinks: theme.showSocialLinks,
				showCopyright: theme.showCopyright,
				copyrightText: text(theme.copyrightText, theme.copyrightTranslations),
				address: [information.city, information.province, information.postalCode, information.country].filter(Boolean).join(', '),
				mapUrl: theme.showFooterMap && isEmbeddableMapsUrl(mapsUrl) ? mapsUrl : null,
				phoneExtension: information.phoneExtension,
				phones,
				tagline,
			},
			colors: theme.colors,
			whatsapp: information.whatsapp,
			metadata: globalMetadata(globalSeo?.fields, information.faviconUrl),
		};
	},

	/** The public addresses of this module, without those search engines were told to skip */
	async sitemap(): Promise<TSitemapPath[]> {
		const [entries, collections, seo] = await Promise.all([targetRepository.liveEntries(), targetRepository.publishedCollections(), seoRepository.findAll()]);
		const hidden = new Set(seo.filter((row) => row.target_id && !row.fields.indexable).map((row) => row.target_id));

		const paths = [
			// The home page is listed by the core already
			...entries.filter((entry) => !entry.is_home && !hidden.has(entry.id)).map((entry) => ({ path: entryPath(entry), updated_at: entry.updated_at })),
			...collections.map((item) => ({ path: `/${item.kind === 'album' ? 'galleries' : 'downloads'}/${item.slug}`, updated_at: item.updated_at })),
		];

		// The list of posts, as fresh as its newest one
		const posts = entries.filter((entry) => entry.type === 'post').map((entry) => entry.updated_at);
		if (posts.length) paths.push({ path: '/posts', updated_at: posts.sort().at(-1)! });

		// Languages may share an address
		return [...new Map(paths.map((item) => [item.path, item])).values()];
	},
};
