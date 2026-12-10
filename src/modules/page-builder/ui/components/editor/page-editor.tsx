'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Loader2, Monitor, Settings2, Smartphone, Tablet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { toastMutationError } from '@/libs/toast';
import { pageDocumentSchema, type TPage } from '@/modules/page-builder/contracts';
import { addSection, createSection, findNode } from '@/modules/page-builder/ui/document';
import { usePage, usePublishPage, useSavePageDocument } from '@/modules/page-builder/ui/hooks/use-page';
import { publicPath } from '@/modules/page-builder/ui/components/page-columns';
import { PageFormModal } from '@/modules/page-builder/ui/components/page-form-modal';
import { PageRenderer } from '@/modules/page-builder/ui/components/page-renderer';
import { Inspector } from './inspector';

/** The width the page is laid out at. Desktop is at least this, and wider if there is room */
const VIEWPORTS = [
	{ key: 'desktop', label: 'Desktop', icon: Monitor, width: 1024 },
	{ key: 'tablet', label: 'Tablet', icon: Tablet, width: 768 },
	{ key: 'mobile', label: 'Mobile', icon: Smartphone, width: 390 },
] as const;

/**
 * Lays the page out at the chosen width and shrinks it when the canvas is narrower, so a desktop
 * layout stays a desktop layout beside the sidebar and inspector.
 */
function Canvas({ viewport, onClick, children }: { viewport: (typeof VIEWPORTS)[number]['key']; onClick: () => void; children: React.ReactNode }) {
	const [available, setAvailable] = useState(0);
	const measure = useCallback((element: HTMLDivElement | null) => {
		if (!element) return;

		const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	const target = VIEWPORTS.find((item) => item.key === viewport)!.width;
	const width = viewport === 'desktop' ? Math.max(target, available) : target;
	const zoom = available ? Math.min(1, available / width) : 1;

	return (
		// Clicking the grey area around the page clears the selection
		<div ref={measure} className="h-[calc(100vh-12rem)] min-h-[420px] overflow-auto rounded-lg border bg-muted/40 p-3" onClick={onClick}>
			<div className="mx-auto min-h-full bg-background shadow-sm" style={{ width, zoom }}>
				{children}
			</div>
		</div>
	);
}

function EditorSurface({ initial, onReload }: { initial: TPage; onReload: () => void }) {
	const router = useRouter();
	const [page, setPage] = useState(initial);
	const [document, setDocument] = useState(initial.document);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [viewport, setViewport] = useState<(typeof VIEWPORTS)[number]['key']>('desktop');
	const [showSettings, setShowSettings] = useState(false);

	const saveMutation = useSavePageDocument();
	const publishMutation = usePublishPage();
	const busy = saveMutation.isPending || publishMutation.isPending;
	// Compared by value, so undoing a change by hand clears the flag
	const dirty = JSON.stringify(document) !== JSON.stringify(page.document);

	/** Returns whether the draft is now stored */
	const save = useCallback(async () => {
		const parsed = pageDocumentSchema.safeParse(document);
		if (!parsed.success) {
			const issue = parsed.error.issues[0];
			// Point at the broken element
			const [, section, , column, , element] = issue.path;
			setSelectedId(document.sections[section as number]?.columns[column as number]?.elements[element as number]?.id ?? null);
			toast.error(issue.message);
			return false;
		}

		try {
			const { data } = await saveMutation.mutateAsync({ id: page.id, data: { revision: page.revision, document } });
			setPage(data);
			// Keep anything typed while the request was running
			setDocument((current) => (current === document ? data.document : current));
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
			if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
				event.preventDefault();
				if (dirty && !busy) void handleSave();
			}
		};

		window.addEventListener('beforeunload', warn);
		window.addEventListener('keydown', shortcut);
		return () => {
			window.removeEventListener('beforeunload', warn);
			window.removeEventListener('keydown', shortcut);
		};
	}, [dirty, busy, handleSave]);

	const leave = () => {
		if (!dirty || window.confirm('Leave without saving your changes?')) router.push('/gundala-admin/d/page-builder');
	};

	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-wrap items-center gap-2">
				<Button variant="ghost" size="sm" onClick={leave}>
					<ArrowLeft className="size-4 mr-1" />
					Pages
				</Button>
				<h1 className="max-w-[240px] truncate font-semibold">{page.title}</h1>
				<StatusBadge status={page.status} />
				{(dirty || (page.status === 'published' && page.has_unpublished_changes)) && (
					<span className="text-xs text-muted-foreground">{dirty ? 'Unsaved changes' : 'Saved, not yet published'}</span>
				)}

				<div className="ml-auto flex flex-wrap items-center gap-2">
					<div className="flex items-center rounded-md border p-0.5">
						{VIEWPORTS.map(({ key, label, icon: Icon }) => (
							<Button key={key} variant={viewport === key ? 'secondary' : 'ghost'} size="sm" className="h-7 w-8 p-0" onClick={() => setViewport(key)} title={label} aria-label={label} aria-pressed={viewport === key}>
								<Icon className="size-4" />
							</Button>
						))}
					</div>
					<Button variant="outline" size="sm" onClick={() => setShowSettings(true)} disabled={dirty} title={dirty ? 'Save the draft first' : 'Page settings'}>
						<Settings2 className="size-4 mr-1" />
						Settings
					</Button>
					{page.status === 'published' && (
						<Button variant="outline" size="sm" asChild>
							<Link href={publicPath(page)} target="_blank">
								<ExternalLink className="size-4 mr-1" />
								View
							</Link>
						</Button>
					)}
					<Button variant="outline" size="sm" onClick={handleSave} disabled={!dirty || busy}>
						{saveMutation.isPending && <Loader2 className="size-4 mr-1 animate-spin" />}
						Save draft
					</Button>
					<Button size="sm" onClick={handlePublish} disabled={busy || (!dirty && !page.has_unpublished_changes)}>
						{publishMutation.isPending && <Loader2 className="size-4 mr-1 animate-spin" />}
						Publish
					</Button>
				</div>
			</div>

			<div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
				<Canvas viewport={viewport} onClick={() => setSelectedId(null)}>
					{document.sections.length === 0 ? (
						<div className="flex min-h-[320px] flex-col items-center justify-center gap-3 p-6 text-center">
							<p className="text-muted-foreground">This page is empty.</p>
							<Button
								size="sm"
								onClick={(event) => {
									event.stopPropagation();
									const section = createSection(1);
									setDocument(addSection(document, section));
									setSelectedId(section.columns[0].id);
								}}
							>
								Add a section
							</Button>
						</div>
					) : (
						<PageRenderer document={document} editor={{ selectedId, onSelect: setSelectedId }} />
					)}
				</Canvas>

				<aside className="h-[calc(100vh-12rem)] min-h-[420px] overflow-y-auto rounded-lg border p-3" aria-label="Inspector">
					<Inspector document={document} selectedId={findNode(document, selectedId) ? selectedId : null} onSelect={setSelectedId} onChange={setDocument} />
				</aside>
			</div>

			<PageFormModal
				isOpen={showSettings}
				onClose={() => {
					setShowSettings(false);
					onReload();
				}}
				page={page}
			/>
		</div>
	);
}

export function PageEditor() {
	const { id } = useParams<{ id: string }>();
	const { data, isLoading, isError, refetch, dataUpdatedAt } = usePage(id);
	// Bumped after the settings dialog, to restart the editor from fresh data
	const [generation, setGeneration] = useState(0);

	if (isLoading) return <Skeleton className="h-[70vh] w-full" />;
	if (isError || !data) {
		return (
			<p className="text-sm text-muted-foreground">
				This page could not be loaded. <Link href="/gundala-admin/d/page-builder" className="underline">Back to pages</Link>
			</p>
		);
	}

	return (
		<EditorSurface
			key={`${data.data.id}-${generation}`}
			initial={data.data}
			onReload={async () => {
				const previous = dataUpdatedAt;
				const result = await refetch();
				if (result.dataUpdatedAt !== previous) setGeneration((value) => value + 1);
			}}
		/>
	);
}
