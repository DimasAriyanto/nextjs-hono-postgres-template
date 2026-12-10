'use client';

import Link from 'next/link';
import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { ExternalLink, EyeOff, Home, PenTool, Settings2, Trash2 } from 'lucide-react';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import dayjs from '@/libs/dayjs';
import type { TPageSummary } from '@/modules/page-builder/contracts';

interface PageColumnsProps {
	onSettings: (page: TPageSummary) => void;
	onUnpublish: (page: TPageSummary) => void;
	onDelete: (page: TPageSummary) => void;
	canManage: boolean;
	page: number;
	limit: number;
}

export const publicPath = (page: Pick<TPageSummary, 'is_home' | 'slug'>) => (page.is_home ? '/' : `/${page.slug}`);

export const createPageColumns = ({ onSettings, onUnpublish, onDelete, canManage, page, limit }: PageColumnsProps): ColumnDef<TPageSummary>[] => [
	{
		id: 'no',
		header: 'No',
		cell: ({ row }) => <span className="text-sm text-muted-foreground">{(page - 1) * limit + row.index + 1}</span>,
		meta: { shrink: true },
		enableSorting: false,
		enableHiding: false,
	},
	{
		accessorKey: 'title',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Page" />,
		cell: ({ row }) => (
			<div className="max-w-[320px]">
				<p className="flex items-center gap-2 font-medium">
					<span className="truncate">{row.original.title}</span>
					{row.original.is_home && (
						<Badge variant="secondary" className="gap-1">
							<Home className="size-3" />
							Home
						</Badge>
					)}
				</p>
				<p className="truncate text-xs text-muted-foreground">{publicPath(row.original)}</p>
			</div>
		),
	},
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
		cell: ({ row }) => {
			const item = row.original;

			return (
				<div className="flex items-center gap-1">
					{canManage && (
						<>
							<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Edit content" aria-label="Edit content">
								<Link href={`/gundala-admin/d/page-builder/${item.id}`}>
									<PenTool className="size-4" />
								</Link>
							</Button>
							<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onSettings(item)} title="Settings" aria-label="Settings">
								<Settings2 className="size-4" />
							</Button>
						</>
					)}
					{item.status === 'published' && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild title="Open page" aria-label="Open page">
							<a href={publicPath(item)} target="_blank" rel="noopener noreferrer">
								<ExternalLink className="size-4" />
							</a>
						</Button>
					)}
					{canManage && item.status === 'published' && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onUnpublish(item)} title="Unpublish" aria-label="Unpublish">
							<EyeOff className="size-4" />
						</Button>
					)}
					{canManage && (
						<Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700" onClick={() => onDelete(item)} title="Delete" aria-label="Delete">
							<Trash2 className="size-4" />
						</Button>
					)}
				</div>
			);
		},
		enableSorting: false,
	},
];
