'use client';

import { BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const TOPICS: { title: string; steps: string[] }[] = [
	{
		title: 'How a page is built',
		steps: [
			'A page is a stack of sections.',
			'A section holds up to six columns. Special sections, such as Hero or Gallery, have their own fields instead.',
			'A column holds elements: headings, text, images, tables and so on.',
		],
	},
	{
		title: 'Adding and moving',
		steps: [
			'With nothing selected, the panel offers sections and ready-made column layouts.',
			'Select a column to add elements to it.',
			'Click a tool to add it, or drag it onto the page. Drag anything on the page to move it.',
		],
	},
	{
		title: 'Saving and publishing',
		steps: [
			'Save keeps a draft that visitors do not see. Publish puts it live.',
			'Preview saves the draft and opens it in a new tab, with the real header and footer.',
			'Reset returns to the last saved draft.',
		],
	},
	{
		title: 'Keyboard',
		steps: ['Ctrl+S saves.', 'Ctrl+Z undoes, Ctrl+Shift+Z or Ctrl+Y redoes. Inside a text field they act on the text.'],
	},
];

export function HelpSheet() {
	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button variant="outline" size="sm" className="size-8 p-0" aria-label="Editor guide" title="Editor guide">
					<BookOpen className="size-4" />
				</Button>
			</SheetTrigger>
			<SheetContent className="gap-0 overflow-y-auto">
				<SheetHeader className="border-b">
					<SheetTitle>Editor guide</SheetTitle>
					<SheetDescription>How pages are put together.</SheetDescription>
				</SheetHeader>
				<div className="grid gap-5 p-4">
					{TOPICS.map((topic) => (
						<section key={topic.title} className="grid gap-2">
							<h3 className="text-sm font-semibold">{topic.title}</h3>
							<ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm leading-relaxed">
								{topic.steps.map((step) => (
									<li key={step}>{step}</li>
								))}
							</ul>
						</section>
					))}
				</div>
			</SheetContent>
		</Sheet>
	);
}
