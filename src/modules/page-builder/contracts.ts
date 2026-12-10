import { z } from 'zod';
import { CONTENT_LOCALES } from '@/i18n/config';

// ============================================
// PAGE DOCUMENT: section → column → element
// ============================================

/** Addresses the app already uses; a page cannot take them */
export const RESERVED_SLUGS = [
	'about',
	'api',
	'articles',
	'auth',
	'contact',
	'email-verified',
	'forgot-password',
	'gundala-admin',
	'login',
	'preview',
	'privacy-policy',
	'register',
	'reset-password',
	'terms-of-service',
	'uploads',
];

// Only addresses that cannot run script. `//host` is excluded so a "relative" link stays on this site
const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i;
const SAFE_SOURCE = /^(https?:\/\/|\/(?!\/))/i;

const linkUrl = z
	.string()
	.trim()
	.max(2000)
	.refine((value) => value === '' || SAFE_LINK.test(value), 'Use a link starting with http(s)://, mailto:, tel:, / or #');

const sourceUrl = z
	.string()
	.trim()
	.max(2000)
	.refine((value) => value === '' || SAFE_SOURCE.test(value), 'Use an address starting with http(s):// or /');

const nodeId = z.string().min(1).max(64);
const text = (max: number) => z.string().max(max);
const items = <T extends z.ZodRawShape>(shape: T, max = 50) => z.array(z.object(shape)).max(max);

export const IMAGE_SHAPES = ['rounded', 'square', 'circle', 'hexagon'] as const;

export const ALIGNMENTS = ['left', 'center', 'right'] as const;

const elementBase = {
	id: nodeId,
	settings: z.object({ align: z.enum(ALIGNMENTS) }),
};

const element = <TType extends string, TShape extends z.ZodRawShape>(type: TType, content: TShape) =>
	z.object({ ...elementBase, type: z.literal(type), content: z.object(content) });

export const pageElementSchema = z.discriminatedUnion('type', [
	element('heading', { text: text(300), level: z.number().int().min(1).max(4) }),
	element('paragraph', { text: text(5000) }),
	element('rich-text', { html: text(100_000) }),
	// `shape` is optional so documents saved before it existed stay valid
	element('image', { url: sourceUrl, alt: text(300), caption: text(300), link: linkUrl, shape: z.enum(IMAGE_SHAPES).optional() }),
	element('button', { label: text(100), url: linkUrl, variant: z.enum(['primary', 'outline']), newTab: z.boolean() }),
	element('list', { items: z.array(text(500)).max(50), ordered: z.boolean() }),
	element('quote', { text: text(2000), author: text(150) }),
	element('video', { url: sourceUrl }),
	element('accordion', { items: z.array(z.object({ title: text(300), text: text(5000) })).max(50) }),
	element('badge', { text: text(100) }),
	element('preformatted', { text: text(20_000) }),
	element('table', { rows: z.array(z.array(text(500)).max(12)).max(100), header: z.boolean(), caption: text(300) }),
	element('info-grid', { columns: z.number().int().min(1).max(4), items: items({ label: text(150), value: text(300) }) }),
	element('card-grid', {
		columns: z.number().int().min(1).max(4),
		items: items({ imageUrl: sourceUrl, title: text(300), text: text(2000), linkUrl, linkLabel: text(100) }),
	}),
	element('pipeline', { direction: z.enum(['horizontal', 'vertical']), items: items({ title: text(300), text: text(2000) }) }),
	element('testimonials', { items: items({ quote: text(2000), name: text(150), role: text(150), imageUrl: sourceUrl }) }),
	element('image-collage', { items: items({ url: sourceUrl, alt: text(300) }, 8) }),
	element('table-of-contents', { title: text(150) }),
]);

export type TPageElement = z.infer<typeof pageElementSchema>;
export type TElementType = TPageElement['type'];

/** Share of a 12 column row */
const width = z.number().int().min(1).max(12);

export const pageColumnSchema = z.object({
	id: nodeId,
	width: z.object({ desktop: width, tablet: width, mobile: width }),
	elements: z.array(pageElementSchema).max(50),
});

export type TPageColumn = z.infer<typeof pageColumnSchema>;

// ---------- blocks: sections that lay themselves out, instead of holding columns ----------

const block = <TType extends string, TShape extends z.ZodRawShape>(type: TType, shape: TShape) =>
	z.object({ type: z.literal(type), ...shape });

const height = z.number().int().min(200).max(900);

export const pageBlockSchema = z.discriminatedUnion('type', [
	block('separator', { label: text(200), line: z.enum(['solid', 'dashed', 'dotted']), align: z.enum(ALIGNMENTS) }),
	block('hero', {
		layout: z.enum(['center', 'split', 'overlay']),
		minHeight: height,
		eyebrow: text(150),
		heading: text(300),
		highlight: text(150),
		description: text(2000),
		primaryLabel: text(100),
		primaryUrl: linkUrl,
		secondaryLabel: text(100),
		secondaryUrl: linkUrl,
		imageUrl: sourceUrl,
		imageAlt: text(300),
	}),
	block('carousel', {
		minHeight: height,
		/** Seconds per slide, 0 to leave it still */
		autoplay: z.number().int().min(0).max(60),
		showArrows: z.boolean(),
		showDots: z.boolean(),
		items: items({ imageUrl: sourceUrl, imageAlt: text(300), subtitle: text(150), title: text(300), text: text(2000), linkLabel: text(100), linkUrl }, 20),
	}),
	block('card-carousel', {
		heading: text(300),
		perView: z.number().int().min(1).max(4),
		items: items({ imageUrl: sourceUrl, title: text(300), text: text(2000), linkUrl, linkLabel: text(100) }, 30),
	}),
	block('gallery', {
		heading: text(300),
		layout: z.enum(['grid', 'featured', 'masonry']),
		columns: z.number().int().min(2).max(6),
		aspect: z.enum(['square', 'landscape', 'portrait', 'original']),
		showCaptions: z.boolean(),
		lightbox: z.boolean(),
		items: items({ url: sourceUrl, alt: text(300), caption: text(300) }, 60),
	}),
	block('milestones', {
		heading: text(300),
		variant: z.enum(['timeline', 'cards']),
		items: items({ period: text(100), title: text(300), text: text(2000) }),
	}),
]);

export type TPageBlock = z.infer<typeof pageBlockSchema>;
export type TBlockType = TPageBlock['type'];

export const SECTION_BACKGROUNDS = ['none', 'muted', 'primary', 'dark'] as const;
export const SECTION_PADDINGS = ['none', 'sm', 'md', 'lg'] as const;
export const SECTION_WIDTHS = ['contained', 'full'] as const;

export const pageSectionSchema = z
	.object({
		id: nodeId,
		settings: z.object({
			background: z.enum(SECTION_BACKGROUNDS),
			padding: z.enum(SECTION_PADDINGS),
			width: z.enum(SECTION_WIDTHS),
		}),
		/** Present on a block section, which then has no columns */
		block: pageBlockSchema.optional(),
		columns: z.array(pageColumnSchema).max(6),
	})
	.refine((section) => (section.block ? section.columns.length === 0 : section.columns.length > 0), {
		message: 'A section holds either columns or a block',
		path: ['columns'],
	});

export type TPageSection = z.infer<typeof pageSectionSchema>;

export const pageDocumentSchema = z
	.object({ sections: z.array(pageSectionSchema).max(50) })
	.refine((document) => {
		const ids = document.sections.flatMap((section) => [
			section.id,
			...section.columns.flatMap((column) => [column.id, ...column.elements.map((item) => item.id)]),
		]);

		return new Set(ids).size === ids.length;
	}, 'Every section, column and element needs its own ID');

export type TPageDocument = z.infer<typeof pageDocumentSchema>;

// ============================================
// REQUEST SCHEMAS
// ============================================

export const slugSchema = z
	.string()
	.trim()
	.max(120)
	.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes')
	.refine((value) => !RESERVED_SLUGS.includes(value), 'This address is already used by the app');

const pageFields = {
	title: z.string().trim().min(1, 'Title is required').max(200),
	/** Left blank, it is made from the title */
	slug: z.union([z.literal(''), slugSchema]).optional(),
	locale: z.enum(CONTENT_LOCALES),
	is_home: z.boolean(),
	seo_description: z.string().trim().max(300).nullable().optional(),
};

export const createPageSchema = z.object(pageFields);
export type TCreatePageRequest = z.infer<typeof createPageSchema>;

export const updatePageSchema = z.object(pageFields).partial();
export type TUpdatePageRequest = z.infer<typeof updatePageSchema>;

/** `revision` is the one the editor loaded, so two editors cannot overwrite each other */
export const savePageDocumentSchema = z.object({
	revision: z.number().int().min(1),
	document: pageDocumentSchema,
});
export type TSavePageDocumentRequest = z.infer<typeof savePageDocumentSchema>;

export const publicPageQuerySchema = z.object({ locale: z.enum(CONTENT_LOCALES).optional() });

// ============================================
// RESPONSE TYPES
// ============================================

export type TPageStatus = 'draft' | 'published';

export type TPageSummary = {
	id: string;
	locale: string;
	title: string;
	slug: string;
	is_home: boolean;
	status: TPageStatus;
	seo_description: string | null;
	published_at: string | null;
	updated_at: string;
};

export type TPage = TPageSummary & {
	document: TPageDocument;
	revision: number;
	/** The draft differs from what visitors see */
	has_unpublished_changes: boolean;
};

export type TPublicPage = {
	title: string;
	slug: string;
	locale: string;
	is_home: boolean;
	seo_description: string | null;
	published_at: string | null;
	document: TPageDocument;
};
