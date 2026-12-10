'use client';

import { useState } from 'react';
import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { uploadImage } from '@/features/upload/apis/upload.api';
import { toastUploadError } from '@/libs/toast';
import type { TPageElement } from '@/modules/page-builder/contracts';
import { ChoiceField } from './choice-field';

function TextField({ label, value, onChange, rows }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
	const id = `field-${label.toLowerCase().replace(/\W+/g, '-')}`;

	return (
		<div className="grid gap-1.5">
			<Label htmlFor={id}>{label}</Label>
			{rows ? (
				<Textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
			) : (
				<Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
			)}
		</div>
	);
}

function ImageUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
	const [busy, setBusy] = useState(false);

	const upload = async (file: File | undefined) => {
		if (!file) return;

		setBusy(true);
		try {
			const { data } = await uploadImage({ file, folder: 'uploads' });
			onUploaded(data.url);
		} catch (error) {
			toastUploadError(error, 'image');
		} finally {
			setBusy(false);
		}
	};

	return (
		<Button variant="outline" size="sm" asChild disabled={busy}>
			<label className="cursor-pointer">
				{busy ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Upload className="size-4 mr-2" />}
				Upload image
				<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
			</label>
		</Button>
	);
}

interface ElementFieldsProps {
	element: TPageElement;
	onChange: (element: TPageElement) => void;
}

/** The inputs for one element's content */
export function ElementFields({ element, onChange }: ElementFieldsProps) {
	// Each case narrows `element`, so the patch is checked against that type's content
	const patch = <T extends TPageElement>(target: T, content: Partial<T['content']>) =>
		onChange({ ...target, content: { ...target.content, ...content } } as T);

	switch (element.type) {
		case 'heading':
			return (
				<>
					<TextField label="Text" value={element.content.text} onChange={(text) => patch(element, { text })} />
					<ChoiceField
						label="Level"
						value={String(element.content.level)}
						options={[['1', 'Heading 1'], ['2', 'Heading 2'], ['3', 'Heading 3'], ['4', 'Heading 4']]}
						onChange={(level) => patch(element, { level: Number(level) })}
					/>
				</>
			);
		case 'paragraph':
			return <TextField label="Text" rows={6} value={element.content.text} onChange={(text) => patch(element, { text })} />;
		case 'rich-text':
			// Keyed because the editor reads its content only when it mounts
			return <RichTextEditor key={element.id} content={element.content.html} onChange={(html) => patch(element, { html })} />;
		case 'image':
			return (
				<>
					<ImageUpload onUploaded={(url) => patch(element, { url })} />
					<TextField label="Image address" value={element.content.url} onChange={(url) => patch(element, { url })} />
					<TextField label="Description for screen readers" value={element.content.alt} onChange={(alt) => patch(element, { alt })} />
					<TextField label="Caption" value={element.content.caption} onChange={(caption) => patch(element, { caption })} />
					<TextField label="Link" value={element.content.link} onChange={(link) => patch(element, { link })} />
				</>
			);
		case 'button':
			return (
				<>
					<TextField label="Label" value={element.content.label} onChange={(label) => patch(element, { label })} />
					<TextField label="Link" value={element.content.url} onChange={(url) => patch(element, { url })} />
					<ChoiceField
						label="Style"
						value={element.content.variant}
						options={[['primary', 'Filled'], ['outline', 'Outline']]}
						onChange={(variant) => patch(element, { variant: variant as 'primary' | 'outline' })}
					/>
					<div className="flex items-center justify-between">
						<Label htmlFor="new-tab">Open in a new tab</Label>
						<Switch id="new-tab" checked={element.content.newTab} onCheckedChange={(newTab) => patch(element, { newTab })} />
					</div>
				</>
			);
		case 'list':
			return (
				<>
					<TextField
						label="Items, one per line"
						rows={6}
						value={element.content.items.join('\n')}
						onChange={(value) => patch(element, { items: value.split('\n') })}
					/>
					<div className="flex items-center justify-between">
						<Label htmlFor="ordered">Numbered</Label>
						<Switch id="ordered" checked={element.content.ordered} onCheckedChange={(ordered) => patch(element, { ordered })} />
					</div>
				</>
			);
		case 'quote':
			return (
				<>
					<TextField label="Quote" rows={4} value={element.content.text} onChange={(text) => patch(element, { text })} />
					<TextField label="Author" value={element.content.author} onChange={(author) => patch(element, { author })} />
				</>
			);
		case 'video':
			return <TextField label="YouTube, Vimeo or video file address" value={element.content.url} onChange={(url) => patch(element, { url })} />;
		case 'accordion': {
			const { items } = element.content;
			const setItem = (index: number, item: Partial<(typeof items)[number]>) =>
				patch(element, { items: items.map((current, i) => (i === index ? { ...current, ...item } : current)) });

			return (
				<div className="grid gap-3">
					{items.map((item, index) => (
						<div key={index} className="grid gap-2 rounded-md border p-2">
							<TextField label={`Title ${index + 1}`} value={item.title} onChange={(title) => setItem(index, { title })} />
							<TextField label={`Content ${index + 1}`} rows={3} value={item.text} onChange={(text) => setItem(index, { text })} />
							<Button variant="ghost" size="sm" className="justify-self-end text-red-500" onClick={() => patch(element, { items: items.filter((_, i) => i !== index) })}>
								<Trash2 className="size-4 mr-1" />
								Remove
							</Button>
						</div>
					))}
					<Button variant="outline" size="sm" onClick={() => patch(element, { items: [...items, { title: '', text: '' }] })}>
						<Plus className="size-4 mr-1" />
						Add item
					</Button>
				</div>
			);
		}
		case 'badge':
			return <TextField label="Text" value={element.content.text} onChange={(text) => patch(element, { text })} />;
	}
}
