'use client';

import { ALIGNMENTS, type TPageBlock } from '@/modules/page-builder/contracts';
import { ChoiceField } from './choice-field';
import { ImageField, ItemsField, SwitchField, TextField } from './fields';

const HEIGHTS: [string, string][] = [['240', 'Short'], ['420', 'Medium'], ['560', 'Tall'], ['720', 'Very tall']];
const choices = (values: string[]): [string, string][] => values.map((value) => [value, value.charAt(0).toUpperCase() + value.slice(1)]);

/** The settings and content of a block section */
export function BlockFields({ block, onChange }: { block: TPageBlock; onChange: (block: TPageBlock) => void }) {
	// Each case narrows `block`, so the patch is checked against that type
	const patch = <T extends TPageBlock>(target: T, changes: Partial<T>) => onChange({ ...target, ...changes });

	switch (block.type) {
		case 'hero':
			return (
				<>
					<ChoiceField label="Layout" value={block.layout} options={[['center', 'Centered'], ['split', 'Text beside image'], ['overlay', 'Text on image']]} onChange={(v) => patch(block, { layout: v as typeof block.layout })} />
					<ChoiceField label="Height" value={String(block.minHeight)} options={HEIGHTS} onChange={(v) => patch(block, { minHeight: Number(v) })} />
					<TextField label="Small text above" value={block.eyebrow} onChange={(eyebrow) => patch(block, { eyebrow })} />
					<TextField label="Heading" value={block.heading} onChange={(heading) => patch(block, { heading })} />
					<TextField label="Underlined words" value={block.highlight} onChange={(highlight) => patch(block, { highlight })} />
					<TextField label="Description" rows={4} value={block.description} onChange={(description) => patch(block, { description })} />
					<TextField label="Button label" value={block.primaryLabel} onChange={(primaryLabel) => patch(block, { primaryLabel })} />
					<TextField label="Button link" value={block.primaryUrl} onChange={(primaryUrl) => patch(block, { primaryUrl })} />
					<TextField label="Second button label" value={block.secondaryLabel} onChange={(secondaryLabel) => patch(block, { secondaryLabel })} />
					<TextField label="Second button link" value={block.secondaryUrl} onChange={(secondaryUrl) => patch(block, { secondaryUrl })} />
					<ImageField value={block.imageUrl} onChange={(imageUrl) => patch(block, { imageUrl })} />
					<TextField label="Image description" value={block.imageAlt} onChange={(imageAlt) => patch(block, { imageAlt })} />
				</>
			);
		case 'carousel':
			return (
				<>
					<ChoiceField label="Height" value={String(block.minHeight)} options={HEIGHTS} onChange={(v) => patch(block, { minHeight: Number(v) })} />
					<ChoiceField label="Autoplay" value={String(block.autoplay)} options={[['0', 'Off'], ['3', 'Every 3 seconds'], ['5', 'Every 5 seconds'], ['8', 'Every 8 seconds']]} onChange={(v) => patch(block, { autoplay: Number(v) })} />
					<SwitchField label="Arrows" checked={block.showArrows} onChange={(showArrows) => patch(block, { showArrows })} />
					<SwitchField label="Dots" checked={block.showDots} onChange={(showDots) => patch(block, { showDots })} />
					<ItemsField
						noun="slide"
						items={block.items}
						fields={[
							{ key: 'imageUrl', label: 'Image', kind: 'image' },
							{ key: 'imageAlt', label: 'Image description' },
							{ key: 'subtitle', label: 'Small text above' },
							{ key: 'title', label: 'Title' },
							{ key: 'text', label: 'Text', kind: 'textarea' },
							{ key: 'linkLabel', label: 'Button label' },
							{ key: 'linkUrl', label: 'Button link' },
						]}
						blank={{ imageUrl: '', imageAlt: '', subtitle: '', title: '', text: '', linkLabel: '', linkUrl: '' }}
						max={20}
						onChange={(items) => patch(block, { items })}
					/>
				</>
			);
		case 'card-carousel':
			return (
				<>
					<TextField label="Heading" value={block.heading} onChange={(heading) => patch(block, { heading })} />
					<ChoiceField label="Cards per view on desktop" value={String(block.perView)} options={[['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]} onChange={(v) => patch(block, { perView: Number(v) })} />
					<ItemsField
						noun="card"
						items={block.items}
						fields={[
							{ key: 'imageUrl', label: 'Image', kind: 'image' },
							{ key: 'title', label: 'Title' },
							{ key: 'text', label: 'Text', kind: 'textarea' },
							{ key: 'linkUrl', label: 'Link' },
							{ key: 'linkLabel', label: 'Link label' },
						]}
						blank={{ imageUrl: '', title: '', text: '', linkUrl: '', linkLabel: '' }}
						max={30}
						onChange={(items) => patch(block, { items })}
					/>
				</>
			);
		case 'gallery':
			return (
				<>
					<TextField label="Heading" value={block.heading} onChange={(heading) => patch(block, { heading })} />
					<ChoiceField label="Layout" value={block.layout} options={choices(['grid', 'featured', 'masonry'])} onChange={(v) => patch(block, { layout: v as typeof block.layout })} />
					<ChoiceField label="Columns" value={String(block.columns)} options={[['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']]} onChange={(v) => patch(block, { columns: Number(v) })} />
					<ChoiceField label="Picture shape" value={block.aspect} options={choices(['square', 'landscape', 'portrait', 'original'])} onChange={(v) => patch(block, { aspect: v as typeof block.aspect })} />
					<SwitchField label="Captions" checked={block.showCaptions} onChange={(showCaptions) => patch(block, { showCaptions })} />
					<SwitchField label="Enlarge on click" checked={block.lightbox} onChange={(lightbox) => patch(block, { lightbox })} />
					<ItemsField
						noun="image"
						items={block.items}
						fields={[{ key: 'url', label: 'Image', kind: 'image' }, { key: 'alt', label: 'Description' }, { key: 'caption', label: 'Caption' }]}
						blank={{ url: '', alt: '', caption: '' }}
						max={60}
						onChange={(items) => patch(block, { items })}
					/>
				</>
			);
		case 'milestones':
			return (
				<>
					<TextField label="Heading" value={block.heading} onChange={(heading) => patch(block, { heading })} />
					<ChoiceField label="Layout" value={block.variant} options={choices(['timeline', 'cards'])} onChange={(v) => patch(block, { variant: v as typeof block.variant })} />
					<ItemsField
						noun="milestone"
						items={block.items}
						fields={[{ key: 'period', label: 'Period' }, { key: 'title', label: 'Title' }, { key: 'text', label: 'Text', kind: 'textarea' }]}
						blank={{ period: '', title: '', text: '' }}
						max={50}
						onChange={(items) => patch(block, { items })}
					/>
				</>
			);
		case 'separator':
			return (
				<>
					<TextField label="Label" value={block.label} onChange={(label) => patch(block, { label })} />
					<ChoiceField label="Line" value={block.line} options={choices(['solid', 'dashed', 'dotted'])} onChange={(v) => patch(block, { line: v as typeof block.line })} />
					<ChoiceField label="Label position" value={block.align} options={choices([...ALIGNMENTS])} onChange={(v) => patch(block, { align: v as typeof block.align })} />
				</>
			);
	}
}
