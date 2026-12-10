'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useWorkspace } from '@/contexts/admin-layout-context';
import { useIsMobile } from '@/hooks/use-mobile';
import { toastMutationError } from '@/libs/toast';
import { pageDocumentSchema, type TPage, type TPageDocument } from '@/modules/page-builder/contracts';
import { dropNode, findNode, removeNode, type TDragSource } from '@/modules/page-builder/ui/document';
import { createHistory, record, redo, replacePresent, undo } from '@/modules/page-builder/ui/history';
import { usePage, usePublishPage, useSavePageDocument } from '@/modules/page-builder/ui/hooks/use-page';
import { PageFormModal } from '@/modules/page-builder/ui/components/page-form-modal';
import { EditorCanvas, type TViewport } from './canvas';
import { ComponentPanel } from './component-panel';
import { Inspector } from './inspector';
import { useEditorSettings } from './settings';
import { Structure } from './structure';
import { EditorToolbar } from './toolbar';
import { nodeLabel } from './tools';
import { useCanvasDrag } from './use-canvas-drag';

function EditorSurface({ initial, onReload }: { initial: TPage; onReload: () => void }) {
	const router = useRouter();
	const [page, setPage] = useState(initial);
	const [history, setHistory] = useState(() => createHistory(initial.document));
	// Bumped by undo and redo, so inputs that read their value only once start over
	const [generation, setGeneration] = useState(0);
	const document = history.present;
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [viewport, setViewport] = useState<TViewport>('desktop');
	const [showSettings, setShowSettings] = useState(false);
	const [settings, setSettings] = useEditorSettings();
	const [tab, setTab] = useState('components');
	const [panelOpen, setPanelOpen] = useState(false);
	const [pendingRemove, setPendingRemove] = useState<string | null>(null);
	const [leaving, setLeaving] = useState(false);
	// Bumped by "Reload canvas", which restarts carousels and the like
	const [canvasRun, setCanvasRun] = useState(0);
	const isMobile = useIsMobile();

	const saveMutation = useSavePageDocument();
	const publishMutation = usePublishPage();
	const busy = saveMutation.isPending || publishMutation.isPending;
	// Compared by value, so undoing a change by hand clears the flag
	const dirty = JSON.stringify(document) !== JSON.stringify(page.document);

	const change = useCallback((next: TPageDocument, mergeKey?: string) => {
		setHistory((current) => record(current, next, mergeKey ?? null, Date.now()));
	}, []);

	const step = useCallback((direction: typeof undo) => {
		setHistory(direction);
		setGeneration((value) => value + 1);
	}, []);

	const drag = useCanvasDrag(document, (next, id) => {
		change(next);
		setSelectedId(id);
	});

	/** Returns whether the draft is now stored */
	const save = useCallback(async () => {
		const parsed = pageDocumentSchema.safeParse(document);
		if (!parsed.success) {
			const issue = parsed.error.issues[0];
			// Point at the broken element
			const [, sectionIndex, , columnIndex, , elementIndex] = issue.path;
			const section = document.sections[sectionIndex as number];
			setSelectedId(section?.columns[columnIndex as number]?.elements[elementIndex as number]?.id ?? section?.id ?? null);
			toast.error(issue.message);
			return false;
		}

		try {
			const { data } = await saveMutation.mutateAsync({ id: page.id, data: { revision: page.revision, document } });
			setPage(data);
			// Keep anything typed while the request was running
			setHistory((current) => (current.present === document ? replacePresent(current, data.document) : current));
			return true;
		} catch (error) {
			toastMutationError(error);
			return false;
		}
	}, [document, page.id, page.revision, saveMutation]);

	const handleSave = useCallback(async () => {
		if (await save()) toast.success('Draft saved');
	}, [save]);

	const handlePublish = async () => {
		if (dirty && !(await save())) return;
		try {
			const { data } = await publishMutation.mutateAsync(page.id);
			setPage(data);
			toast.success('Page published');
		} catch (error) {
			toastMutationError(error);
		}
	};

	useEffect(() => {
		const warn = (event: BeforeUnloadEvent) => {
			if (dirty) event.preventDefault();
		};
		const shortcut = (event: KeyboardEvent) => {
			if (!event.ctrlKey && !event.metaKey) return;
			const key = event.key.toLowerCase();

			if (key === 's') {
				event.preventDefault();
				if (dirty && !busy) void handleSave();
				return;
			}

			// Inside a text field these keys undo the typing there
			const target = event.target as HTMLElement;
			if (target.isContentEditable || target.matches('input, textarea')) return;

			if (key === 'z' || key === 'y') {
				event.preventDefault();
				step(key === 'y' || event.shiftKey ? redo : undo);
			}
		};

		window.addEventListener('beforeunload', warn);
		window.addEventListener('keydown', shortcut);
		return () => {
			window.removeEventListener('beforeunload', warn);
			window.removeEventListener('keydown', shortcut);
		};
	}, [dirty, busy, handleSave, step]);

	const goBack = () => router.push('/gundala-admin/d/page-builder');
	const leave = () => (dirty ? setLeaving(true) : goBack());
	useWorkspace('Pages', leave);

	/** Adds at the end of the page */
	const append = (source: TDragSource) => {
		const dropped = dropNode(document, source, { targetId: null, after: false });
		if (!dropped) return;

		change(dropped.document);
		setSelectedId(dropped.id);
	};

	const remove = (id: string) => {
		const node = findNode(document, id);
		if (!node) return;

		change(removeNode(document, id));
		setSelectedId(node.kind === 'element' ? node.column.id : node.kind === 'column' ? node.section.id : null);
	};
	const requestRemove = (id: string) => (settings.confirmDelete ? setPendingRemove(id) : remove(id));
	const pendingNode = findNode(document, pendingRemove);

	const handleReset = () => {
		change(page.document);
		setGeneration((value) => value + 1);
		setSelectedId(null);
	};

	/** Opens the saved draft in a new tab */
	const handlePreview = async () => {
		// Opened before saving, or the browser blocks it as a pop-up
		const tab = window.open('about:blank', '_blank');
		if (!tab) return toast.error('Allow pop-ups to open the preview');
		tab.opener = null;

		if (dirty && !(await save())) return tab.close();
		tab.location.replace(`/preview/${page.id}`);
	};

	const select = (id: string | null) => {
		setSelectedId(id);
		if (id) setTab('components');
	};

	const panel = (
		<ComponentPanel
			tab={tab}
			onTabChange={setTab}
			settings={settings}
			onSettingsChange={setSettings}
			components={
				<Inspector
					key={generation}
					document={document}
					selectedId={findNode(document, selectedId) ? selectedId : null}
					onSelect={setSelectedId}
					onChange={change}
					onRemove={requestRemove}
					paletteDrag={drag.paletteProps}
				/>
			}
			structure={<Structure document={document} selectedId={selectedId} onSelect={setSelectedId} onEdit={select} onRemove={requestRemove} />}
		/>
	);

	return (
		<>
			{!isMobile && (
				<aside aria-label="Content editor panel" className="hidden h-full w-80 shrink-0 py-2 pr-2 md:flex">
					{panel}
				</aside>
			)}
			<div className="flex min-w-0 flex-1 flex-col gap-2 py-2 pr-2 pl-2 md:pl-0">
				<EditorToolbar
					title={page.title}
					viewport={viewport}
					onViewport={setViewport}
					dirty={dirty}
					busy={busy}
					saving={saveMutation.isPending}
					publishing={publishMutation.isPending}
					canPublish={dirty || page.has_unpublished_changes}
					canUndo={history.past.length > 0}
					canRedo={history.future.length > 0}
					onUndo={() => step(undo)}
					onRedo={() => step(redo)}
					onReset={handleReset}
					onSave={handleSave}
					onPublish={handlePublish}
					onPreview={handlePreview}
					onReload={() => setCanvasRun((value) => value + 1)}
					onSettings={() => setShowSettings(true)}
					onBack={leave}
					onOpenPanel={() => setPanelOpen(true)}
				/>
				<EditorCanvas
					key={canvasRun}
					viewport={viewport}
					document={document}
					editor={{ selectedId, onSelect: select, dragProps: drag.nodeProps, drop: drag.indicator, guides: settings.showGuides }}
					dragProps={drag.canvasProps}
					published={page.status === 'published'}
					isHome={page.is_home}
					note={dirty ? 'Unsaved changes' : page.status === 'published' && page.has_unpublished_changes ? 'Saved, not yet published' : null}
					onClearSelection={() => setSelectedId(null)}
					onAdd={append}
				/>
			</div>

			{isMobile && (
				<Sheet open={panelOpen} onOpenChange={setPanelOpen}>
					<SheetContent side="left" className="p-2 pt-10" aria-describedby={undefined}>
						<SheetTitle className="sr-only">Content editor panel</SheetTitle>
						{panel}
					</SheetContent>
				</Sheet>
			)}

			<AlertDialog open={!!pendingNode} onOpenChange={(open) => !open && setPendingRemove(null)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete {pendingNode && nodeLabel(pendingNode).toLowerCase()}?</AlertDialogTitle>
						<AlertDialogDescription>
							{pendingNode?.kind === 'element' ? 'It is removed from the page.' : 'Everything inside it is removed as well.'}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => pendingRemove && remove(pendingRemove)}>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog open={leaving} onOpenChange={setLeaving}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
						<AlertDialogDescription>Your edits to this page are lost if you leave now.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Stay in the editor</AlertDialogCancel>
						<AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={goBack}>
							Discard and leave
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<PageFormModal
				isOpen={showSettings}
				onClose={() => {
					setShowSettings(false);
					onReload();
				}}
				page={page}
			/>
		</>
	);
}

export function PageEditor() {
	const { id } = useParams<{ id: string }>();
	const { data, isLoading, isError, refetch, dataUpdatedAt } = usePage(id);
	// Bumped after the settings dialog, to restart the editor from fresh data
	const [restarts, setRestarts] = useState(0);

	if (isLoading) return <Skeleton className="m-2 h-[70vh] w-full" />;
	if (isError || !data) {
		return (
			<p className="text-sm text-muted-foreground">
				This page could not be loaded. <Link href="/gundala-admin/d/page-builder" className="underline">Back to pages</Link>
			</p>
		);
	}

	return (
		<EditorSurface
			key={`${data.data.id}-${restarts}`}
			initial={data.data}
			onReload={async () => {
				const previous = dataUpdatedAt;
				const result = await refetch();
				if (result.dataUpdatedAt !== previous) setRestarts((value) => value + 1);
			}}
		/>
	);
}
