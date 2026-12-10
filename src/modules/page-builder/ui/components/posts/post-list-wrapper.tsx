'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { parseAsInteger, useQueryState } from 'nuqs';
import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { ExternalLink, EyeOff, ImageOff, PenTool, Plus, Settings2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableFacetedFilter } from '@/components/data-table/data-table-faceted-filter';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import dayjs from '@/libs/dayjs';
import { toastDeleteError, toastMutationError } from '@/libs/toast';
import { CONTENT_STATUSES, type TPageSummary } from '@/modules/page-builder/contracts';
import { useCan, useCategories } from '@/modules/page-builder/ui/hooks/use-content';
import { useDeletePage, usePages, useUnpublishPage } from '@/modules/page-builder/ui/hooks/use-page';
import { DeleteDialog } from '../shared';
import { PostFormModal } from './post-form-modal';

const isScheduled = (post: TPageSummary) => post.status === 'published' && !!post.published_at && dayjs.utc(post.published_at).isAfter(dayjs());

export function PostListWrapper() {
	const router = useRouter();
	const canManage = useCan('menu.post.manage');
	const [showModal, setShowModal] = useState(false);
	const [editing, setEditing] = useState<TPageSummary | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<TPageSummary | null>(null);
	const [keywords] = useQueryState('keywords');
	const [status] = useQueryState('status');
	const [category] = useQueryState('category');
	const [page] = useQueryState('page', parseAsInteger.withDefault(1));
	const [limit] = useQueryState('limit', parseAsInteger.withDefault(10));

	const { data, isLoading, isError } = usePages('post', {
		page,
		limit,
		search: keywords ?? undefined,
		status: status ?? undefined,
		category_id: category ?? undefined,
	});
	const { data: categories } = useCategories();
	const deleteMutation = useDeletePage('post');
	const unpublishMutation = useUnpublishPage('post');

	const openModal = (post: TPageSummary | null) => {
		setEditing(post);
		setShowModal(true);
	};

	const unpublish = (post: TPageSummary) =>
		unpublishMutation.mutate(post.id, { onSuccess: () => toast.success('Post unpublished'), onError: toastMutationError });

	const remove = () =>
		deleteTarget &&
		deleteMutation.mutate(deleteTarget.id, {
			onSuccess: () => {
				toast.success('Post deleted');
				setDeleteTarget(null);
			},
			onError: () => toastDeleteError('post'),
		});

	const columns: ColumnDef<TPageSummary>[] = [
		{
			accessorKey: 'title',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Post" />,
			cell: ({ row }) => (
				<div className="flex max-w-[360px] items-center gap-3">
					<span className="bg-muted flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded">
						{row.original.cover_url ? (
							// eslint-disable-next-line @next/next/no-img-element
							<img src={row.original.cover_url} alt="" className="size-full object-cover" />
						) : (
							<ImageOff className="text-muted-foreground size-4" />
						)}
					</span>
					<div className="min-w-0">
						<p className="truncate font-medium">{row.original.title}</p>
						<p className="text-muted-foreground truncate text-xs">/posts/{row.original.slug}</p>
					</div>
				</div>
			),
		},
		{
			accessorKey: 'category_name',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
			cell: ({ row }) => <span className="text-sm">{row.original.category_name ?? '—'}</span>,
		},
		{
			accessorKey: 'locale',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Language" />,
			cell: ({ row }) => <span className="text-sm uppercase">{row.original.locale}</span>,
		},
		{
			accessorKey: 'status',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
			cell: ({ row }) => (isScheduled(row.original) ? <Badge variant="outline">Scheduled</Badge> : <StatusBadge status={row.original.status} />),
		},
		{
			accessorKey: 'published_at',
			header: ({ column }) => <DataTableColumnHeader column={column} title="Publish date" />,
			cell: ({ row }) => (
				<span className="text-sm whitespace-nowrap">
					{row.original.published_at ? dayjs.utc(row.original.published_at).local().format('DD MMM YYYY') : '—'}
				</span>
			),
		},
		{
			id: 'actions',
			header: 'Actions',
			enableSorting: false,
			cell: ({ row }) => {
				const post = row.original;

				return (
					<div className="flex items-center gap-1">
						{canManage && (
							<>
								<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Edit content" aria-label="Edit content">
									<Link href={`/gundala-admin/d/posts/${post.id}`}>
										<PenTool className="size-4" />
									</Link>
								</Button>
								<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openModal(post)} title="Settings" aria-label="Settings">
									<Settings2 className="size-4" />
								</Button>
							</>
						)}
						{post.status === 'published' && !isScheduled(post) && (
							<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Open post" aria-label="Open post">
								<a href={`/posts/${post.slug}`} target="_blank" rel="noopener noreferrer">
									<ExternalLink className="size-4" />
								</a>
							</Button>
						)}
						{canManage && post.status === 'published' && (
							<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => unpublish(post)} title="Unpublish" aria-label="Unpublish">
								<EyeOff className="size-4" />
							</Button>
						)}
						{canManage && (
							<Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700" onClick={() => setDeleteTarget(post)} title="Delete" aria-label="Delete">
								<Trash2 className="size-4" />
							</Button>
						)}
					</div>
				);
			},
		},
	];

	const Filters = () => (
		<>
			<DataTableFacetedFilter paramName="status" title="Status" options={CONTENT_STATUSES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
			<DataTableFacetedFilter paramName="category" title="Category" options={(categories?.data ?? []).map((item) => ({ value: item.id, label: item.name }))} />
		</>
	);

	const Actions = () => (
		<Button onClick={() => openModal(null)} size="sm">
			<Plus className="mr-2 h-4 w-4" />
			Add Post
		</Button>
	);

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Website' }, { label: 'Posts' }]}
				title="Posts"
				description="News and information published on your website."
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

			<PostFormModal
				isOpen={showModal}
				onClose={() => setShowModal(false)}
				post={editing}
				onCreated={(created, openEditor) => openEditor && router.push(`/gundala-admin/d/posts/${created.id}`)}
			/>

			<DeleteDialog
				title="Delete post"
				target={deleteTarget?.title ?? null}
				description="the post and its published versions are removed. This cannot be undone."
				busy={deleteMutation.isPending}
				onClose={() => setDeleteTarget(null)}
				onConfirm={remove}
			/>
		</>
	);
}
