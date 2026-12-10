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
	element('image', { url: sourceUrl, alt: text(300), caption: text(300), link: linkUrl }),
	element('button', { label: text(100), url: linkUrl, variant: z.enum(['primary', 'outline']), newTab: z.boolean() }),
	element('list', { items: z.array(text(500)).max(50), ordered: z.boolean() }),
	element('quote', { text: text(2000), author: text(150) }),
	element('video', { url: sourceUrl }),
	element('accordion', { items: z.array(z.object({ title: text(300), text: text(5000) })).max(50) }),
	element('badge', { text: text(100) }),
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

export const SECTION_BACKGROUNDS = ['none', 'muted', 'primary', 'dark'] as const;
export const SECTION_PADDINGS = ['none', 'sm', 'md', 'lg'] as const;
export const SECTION_WIDTHS = ['contained', 'full'] as const;

export const pageSectionSchema = z.object({
	id: nodeId,
	settings: z.object({
		background: z.enum(SECTION_BACKGROUNDS),
		padding: z.enum(SECTION_PADDINGS),
		width: z.enum(SECTION_WIDTHS),
	}),
	columns: z.array(pageColumnSchema).min(1).max(6),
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
