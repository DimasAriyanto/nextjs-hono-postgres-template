/**
 * Turns a page document into markup. Used by the public page (on the server) and by the editor
 * canvas (in the browser), so it has no hooks and no 'use client'.
 *
 * Layout follows the width of the page container, not of the window (container queries), so the
 * editor can preview tablet and phone layouts by narrowing the canvas.
 */
import type { ReactNode } from 'react';
import { sanitizeHtml } from '@/libs/sanitize-html';
import { cn } from '@/libs/utils';
import type { TPageColumn, TPageDocument, TPageElement, TPageSection } from '@/modules/page-builder/contracts';
import { videoSource } from '@/modules/page-builder/ui/video';

/** Present only in the editor, where nodes can be clicked to select them */
export type TRendererEditor = {
	selectedId: string | null;
	onSelect: (id: string) => void;
};

// Spelled out because Tailwind only sees class names that appear literally in the source
const SPAN_MOBILE = ['', 'col-span-1', 'col-span-2', 'col-span-3', 'col-span-4', 'col-span-5', 'col-span-6', 'col-span-7', 'col-span-8', 'col-span-9', 'col-span-10', 'col-span-11', 'col-span-12'];
const SPAN_TABLET = ['', '@2xl:col-span-1', '@2xl:col-span-2', '@2xl:col-span-3', '@2xl:col-span-4', '@2xl:col-span-5', '@2xl:col-span-6', '@2xl:col-span-7', '@2xl:col-span-8', '@2xl:col-span-9', '@2xl:col-span-10', '@2xl:col-span-11', '@2xl:col-span-12'];
const SPAN_DESKTOP = ['', '@5xl:col-span-1', '@5xl:col-span-2', '@5xl:col-span-3', '@5xl:col-span-4', '@5xl:col-span-5', '@5xl:col-span-6', '@5xl:col-span-7', '@5xl:col-span-8', '@5xl:col-span-9', '@5xl:col-span-10', '@5xl:col-span-11', '@5xl:col-span-12'];

const BACKGROUNDS = {
	none: '',
	muted: 'bg-muted',
	primary: 'bg-primary text-primary-foreground',
	dark: 'bg-foreground text-background',
};
const PADDINGS = { none: 'py-0', sm: 'py-6', md: 'py-12', lg: 'py-20' };
const ALIGNS = { left: 'text-left', center: 'text-center', right: 'text-right' };
const JUSTIFY = { left: 'justify-start', center: 'justify-center', right: 'justify-end' };

const RICH_TEXT =
	'[&_a]:underline [&_h1]:mt-4 [&_h1]:mb-3 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_img]:my-4 [&_img]:rounded-md [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5';

const HEADINGS = {
	1: 'text-3xl font-bold tracking-tight @2xl:text-5xl',
	2: 'text-2xl font-bold tracking-tight @2xl:text-3xl',
	3: 'text-xl font-semibold',
	4: 'text-lg font-semibold',
};

/** `null` when the element has nothing to show yet */
function elementBody(element: TPageElement): ReactNode {
	const { align } = element.settings;

	switch (element.type) {
		case 'heading': {
			const Tag = `h${element.content.level}` as 'h1' | 'h2' | 'h3' | 'h4';
			return element.content.text ? <Tag className={HEADINGS[Tag.slice(1) as '1' | '2' | '3' | '4']}>{element.content.text}</Tag> : null;
		}
		case 'paragraph':
			return element.content.text ? <p className="leading-relaxed whitespace-pre-line">{element.content.text}</p> : null;
		case 'rich-text':
			return element.content.html.replace(/<p[^>]*><\/p>/g, '') ? (
				<div className={RICH_TEXT} dangerouslySetInnerHTML={{ __html: sanitizeHtml(element.content.html) }} />
			) : null;
		case 'image': {
			const { url, alt, caption, link } = element.content;
			if (!url) return null;
			// Any address can be entered, so next/image (which needs a host allowlist) is not used
			// eslint-disable-next-line @next/next/no-img-element
			const image = <img src={url} alt={alt} className="inline-block h-auto max-w-full rounded-lg" />;
			return (
				<figure>
					{link ? <a href={link}>{image}</a> : image}
					{caption && <figcaption className="mt-2 text-sm opacity-70">{caption}</figcaption>}
				</figure>
			);
		}
		case 'button': {
			const { label, url, variant, newTab } = element.content;
			if (!label) return null;
			return (
				<div className={cn('flex', JUSTIFY[align])}>
					<a
						href={url || undefined}
						target={newTab ? '_blank' : undefined}
						rel={newTab ? 'noopener noreferrer' : undefined}
						className={cn(
							'inline-flex items-center rounded-md px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90',
							variant === 'primary'
								? // Stays visible on a section that is itself in the primary colour
									'bg-primary text-primary-foreground in-data-[background=primary]:bg-background in-data-[background=primary]:text-foreground'
								: 'border border-current',
						)}
					>
						{label}
					</a>
				</div>
			);
		}
		case 'list': {
			const items = element.content.items.filter((item) => item.trim());
			if (!items.length) return null;
			const Tag = element.content.ordered ? 'ol' : 'ul';
			return (
				<Tag className={cn('space-y-1 pl-5 text-left', element.content.ordered ? 'list-decimal' : 'list-disc', align !== 'left' && 'inline-block')}>
					{items.map((item, index) => (
						<li key={index}>{item}</li>
					))}
				</Tag>
			);
		}
		case 'quote':
			return element.content.text ? (
				<blockquote className="border-l-4 border-current/30 pl-4 text-left">
					<p className="text-lg italic whitespace-pre-line">{element.content.text}</p>
					{element.content.author && <footer className="mt-2 text-sm opacity-70">— {element.content.author}</footer>}
				</blockquote>
			) : null;
		case 'video': {
			const source = videoSource(element.content.url);
			if (!source) return null;
			return source.kind === 'embed' ? (
				<iframe
					src={source.url}
					title="Video"
					loading="lazy"
					allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
					allowFullScreen
					className="aspect-video w-full rounded-lg"
				/>
			) : (
				<video src={source.url} controls className="w-full rounded-lg" />
			);
		}
		case 'accordion': {
			const items = element.content.items.filter((item) => item.title.trim());
			if (!items.length) return null;
			return (
				<div className="divide-y divide-current/15 rounded-lg border border-current/15 text-left">
					{items.map((item, index) => (
						// <details> keeps this working without any script
						<details key={index} className="group px-4 py-3">
							<summary className="cursor-pointer font-medium">{item.title}</summary>
							<p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">{item.text}</p>
						</details>
					))}
				</div>
			);
		}
		case 'badge':
			return element.content.text ? (
				<span className="inline-flex rounded-full border border-current/30 px-3 py-1 text-xs font-medium">{element.content.text}</span>
			) : null;
	}
}

/** Click handling and outline for a node in the editor */
function editorProps(editor: TRendererEditor | undefined, id: string) {
	if (!editor) return {};

	return {
		'data-node': id,
		onClick: (event: React.MouseEvent) => {
			event.preventDefault();
			event.stopPropagation();
			editor.onSelect(id);
		},
	};
}

const outline = (editor: TRendererEditor | undefined, id: string) =>
	editor && cn('cursor-pointer outline-offset-2 hover:outline-1 hover:outline-dashed hover:outline-sky-500', editor.selectedId === id && 'outline-2 outline-solid outline-sky-500 hover:outline-2');

const placeholder = (label: string) => <div className="rounded-md border border-dashed border-current/30 p-3 text-center text-sm opacity-60">{label}</div>;

function Column({ column, editor }: { column: TPageColumn; editor?: TRendererEditor }) {
	return (
		<div
			{...editorProps(editor, column.id)}
			className={cn(
				'flex min-w-0 flex-col gap-4',
				SPAN_MOBILE[column.width.mobile],
				SPAN_TABLET[column.width.tablet],
				SPAN_DESKTOP[column.width.desktop],
				outline(editor, column.id),
			)}
		>
			{column.elements.map((element) => {
				const body = elementBody(element);
				if (!body && !editor) return null;

				return (
					<div key={element.id} {...editorProps(editor, element.id)} className={cn(ALIGNS[element.settings.align], outline(editor, element.id))}>
						{/* An iframe or player would swallow the click that selects the element */}
						<div className={cn(editor && element.type === 'video' && 'pointer-events-none')}>
							{body ?? placeholder(`Empty ${element.type}`)}
						</div>
					</div>
				);
			})}
			{editor && column.elements.length === 0 && placeholder('Empty column')}
		</div>
	);
}

function Section({ section, editor }: { section: TPageSection; editor?: TRendererEditor }) {
	const { background, padding, width } = section.settings;

	return (
		<section
			{...editorProps(editor, section.id)}
			data-background={background}
			className={cn(BACKGROUNDS[background], PADDINGS[padding], outline(editor, section.id))}
		>
			<div className={cn('grid grid-cols-12 gap-6', width === 'contained' && 'mx-auto max-w-7xl px-4 @2xl:px-6')}>
				{section.columns.map((column) => (
					<Column key={column.id} column={column} editor={editor} />
				))}
			</div>
		</section>
	);
}

export function PageRenderer({ document, editor }: { document: TPageDocument; editor?: TRendererEditor }) {
	return (
		<div className="@container">
			{document.sections.map((section) => (
				<Section key={section.id} section={section} editor={editor} />
			))}
		</div>
	);
}
