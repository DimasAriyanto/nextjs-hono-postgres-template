'use client';

import Link from 'next/link';
import { ExternalLink, FileText, Loader2, Monitor, Plus, Redo2, RefreshCw, Settings2, Smartphone, Tablet, Undo2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { TViewport } from './canvas';
import { HelpSheet } from './help-sheet';

const VIEWPORTS = [
	{ key: 'desktop', label: 'Desktop', icon: Monitor },
	{ key: 'tablet', label: 'Tablet', icon: Tablet },
	{ key: 'mobile', label: 'Mobile', icon: Smartphone },
] as const;

const Divider = () => <Separator orientation="vertical" className="h-4!" />;

function IconButton({ label, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
	return (
		<Button variant="outline" size="sm" className="size-8 p-0" aria-label={label} title={label} {...props}>
			{children}
		</Button>
	);
}

interface ToolbarProps {
	/** The language switcher of what is being edited */
	languages?: React.ReactNode;
	title: string;
	/** The list this entry belongs to, e.g. "Pages" */
	section: string;
	noun: string;
	viewport: TViewport;
	onViewport: (viewport: TViewport) => void;
	dirty: boolean;
	busy: boolean;
	saving: boolean;
	publishing: boolean;
	canPublish: boolean;
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
	onReset: () => void;
	onSave: () => void;
	onPublish: () => void;
	onPreview: () => void;
	onReload: () => void;
	onSettings: () => void;
	onBack: () => void;
	/** Opens the component panel where it does not fit beside the canvas */
	onOpenPanel: () => void;
}

export function EditorToolbar(props: ToolbarProps) {
	const { dirty, busy } = props;

	return (
		<div className="bg-background flex min-h-[49px] shrink-0 flex-wrap items-center gap-2 rounded-lg border px-2 py-1.5">
			<SidebarTrigger className="md:hidden" />
			<Button variant="outline" size="sm" className="size-8 p-0 md:hidden" onClick={props.onOpenPanel} aria-label="Components">
				<Plus className="size-4" />
			</Button>
			<IconButton label={`Back to ${props.section.toLowerCase()}`} onClick={props.onBack}>
				<FileText className="size-4" />
			</IconButton>
			<Divider />
			<nav aria-label="breadcrumb" className="text-muted-foreground flex min-w-0 flex-1 items-center gap-1.5 text-sm">
				<span className="hidden items-center gap-1.5 2xl:flex">
					<Link href="/gundala-admin/d" className="hover:text-foreground">Admin Portal</Link>
					<span aria-hidden>›</span>
					<span>Website &amp; Content</span>
					<span aria-hidden>›</span>
					<button type="button" className="hover:text-foreground" onClick={props.onBack}>{props.section}</button>
					<span aria-hidden>›</span>
				</span>
				<h1 className="text-foreground truncate font-medium">{props.title}</h1>
			</nav>

			<div className="flex flex-wrap items-center gap-2">
				{props.languages}
				<div className="flex items-center rounded-md border p-0.5" role="group" aria-label="Preview width">
					{VIEWPORTS.map(({ key, label, icon: Icon }) => (
						<Button key={key} variant={props.viewport === key ? 'secondary' : 'ghost'} size="sm" className="h-7 w-8 p-0" onClick={() => props.onViewport(key)} title={label} aria-label={label} aria-pressed={props.viewport === key}>
							<Icon className="size-4" />
						</Button>
					))}
				</div>
				<Divider />
				<IconButton label="Preview in a new tab" onClick={props.onPreview} disabled={busy}>
					<ExternalLink className="size-4" />
				</IconButton>
				<IconButton label="Reload canvas" onClick={props.onReload}>
					<RefreshCw className="size-4" />
				</IconButton>
				<Divider />
				<IconButton label="Undo" title="Undo (Ctrl+Z)" onClick={props.onUndo} disabled={!props.canUndo || busy}>
					<Undo2 className="size-4" />
				</IconButton>
				<IconButton label="Redo" title="Redo (Ctrl+Shift+Z)" onClick={props.onRedo} disabled={!props.canRedo || busy}>
					<Redo2 className="size-4" />
				</IconButton>
				<ConfirmDialog
					title="Reset all changes?"
					description="The editor goes back to the last saved draft. Undo can bring the changes back until you leave."
					confirmLabel="Reset changes"
					cancelLabel="Keep editing"
					onConfirm={props.onReset}
					trigger={
						<Button variant="outline" size="sm" disabled={!dirty || busy}>
							Reset
						</Button>
					}
				/>
				<IconButton label={`${props.noun} settings`} title={dirty ? 'Save the draft first' : `${props.noun} settings`} onClick={props.onSettings} disabled={dirty}>
					<Settings2 className="size-4" />
				</IconButton>
				<Button variant="outline" size="sm" onClick={props.onSave} disabled={!dirty || busy}>
					{props.saving && <Loader2 className="mr-1 size-4 animate-spin" />}
					Save draft
				</Button>
				<Button size="sm" onClick={props.onPublish} disabled={busy || !props.canPublish}>
					{props.publishing && <Loader2 className="mr-1 size-4 animate-spin" />}
					Publish
				</Button>
				<HelpSheet />
			</div>
		</div>
	);
}
