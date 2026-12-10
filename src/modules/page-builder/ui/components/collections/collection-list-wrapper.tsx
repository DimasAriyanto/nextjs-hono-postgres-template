'use client';

import { useState } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';
import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableFacetedFilter } from '@/components/data-table/data-table-faceted-filter';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import dayjs from '@/libs/dayjs';
import { toastMutationError } from '@/libs/toast';
import { CONTENT_STATUSES, type TCollection } from '@/modules/page-builder/contracts';
import * as contentApi from '@/modules/page-builder/ui/apis/content.api';
import { useCan, useCollections, useContentMutation } from '@/modules/page-builder/ui/hooks/use-content';
import { DeleteDialog } from '../shared';
import { CollectionForm } from './collection-form';

const KINDS = {
	albums: {
		title: 'Galleries',
		noun: 'Album',
		items: 'Pictures',
		path: '/galleries',
		permission: 'menu.album.manage',
		description: 'Albums of activities and documentation, built from the media library.',
	},
	downloads: {
		title: 'Download Center',
		noun: 'Collection',
		items: 'Files',
		path: '/downloads',
		permission: 'menu.download.manage',
		description: 'Collections of documents and files for your visitors.',
	},
} as const;

export function CollectionListWrapper({ kind }: { kind: contentApi.TCollectionKind }) {
	const text = KINDS[kind];
	const canManage = useCan(text.permission);
	const [editing, setEditing] = useState<TCollection | null | undefined>(undefined);
	const [deleteTarget, setDeleteTarget] = useState<TCollection | null>(null);
	const [keywords] = useQueryState('keywords');
	const [status] = useQueryState('status');
	const [page] = useQueryState('page', parseAsInteger.withDefault(1));
	const [limit] = useQueryState('limit', parseAsInteger.withDefault(10));

	const { data, isLoading, isError } = useCollections(kind, { page, limit, search: keywords ?? undefined, status: status ?? undefined });
	const remove = useContentMutation('collections', (id: string) => contentApi.deleteCollection(kind, id));

	const columns: ColumnDef<TCollection>[] = [
		{
			accessorKey: 'title',
			header: ({ column }) => <DataTableColumnHeader column={column} title={text.noun} />,
			cell: ({ row }) => (
				<div className="max-w-[360px]">
					<p className="truncate font-medium">{row.original.title}</p>
					<p className="text-muted-foreground truncate text-xs">{text.path}/{row.original.slug}</p>
				</div>
			),
		},
		{ id: 'items', header: text.items, cell: ({ row }) => <span className="text-sm">{row.original.items.length}</span> },
		{
			accessorKey: 'locale',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Language" />,
			cell: ({ row }) => <span className="text-sm uppercase">{row.original.locale}</span>,
		},
		{
			accessorKey: 'status',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
			cell: ({ row }) => <StatusBadge status={row.original.status} />,
		},
		{
			accessorKey: 'updated_at',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
			cell: ({ row }) => <span className="text-sm whitespace-nowrap">{dayjs.utc(row.original.updated_at).local().format('DD MMM YYYY')}</span>,
		},
		{
			id: 'actions',
			header: 'Actions',
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex items-center gap-1">
					{canManage && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditing(row.original)} title="Edit" aria-label="Edit">
							<Pencil className="size-4" />
						</Button>
					)}
					{row.original.status === 'published' && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Open" aria-label="Open">
							<a href={`${text.path}/${row.original.slug}`} target="_blank" rel="noopener noreferrer">
								<ExternalLink className="size-4" />
							</a>
						</Button>
					)}
					{canManage && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700" onClick={() => setDeleteTarget(row.original)} title="Delete" aria-label="Delete">
							<Trash2 className="size-4" />
						</Button>
					)}
				</div>
			),
		},
	];

	const Filters = () => (
		<DataTableFacetedFilter paramName="status" title="Status" options={CONTENT_STATUSES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
	);

	const Actions = () => (
		<Button onClick={() => setEditing(null)} size="sm">
			<Plus className="mr-2 h-4 w-4" />
			Add {text.noun}
		</Button>
	);

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: text.title }]}
				title={text.title}
				description={text.description}
			/>

			<DataTable
				columns={columns}
				data={data?.data ?? []}
				meta={{ limit, total: data?.meta?.pagination?.total ?? 0 }}
				FilterComp={Filters}
				CreateComp={canManage ? Actions : undefined}
				isError={isError}
				isLoading={isLoading}
			/>

			{editing !== undefined && <CollectionForm kind={kind} collection={editing} onClose={() => setEditing(undefined)} />}

			<DeleteDialog
				title={`Delete ${text.noun.toLowerCase()}`}
				target={deleteTarget?.title ?? null}
				description="the files stay in the media library. This cannot be undone."
				busy={remove.isPending}
				onClose={() => setDeleteTarget(null)}
				onConfirm={() =>
					deleteTarget &&
					remove.mutate(deleteTarget.id, {
						onSuccess: () => {
							toast.success('Deleted');
							setDeleteTarget(null);
						},
						onError: toastMutationError,
					})
				}
			/>
		</>
	);
}
