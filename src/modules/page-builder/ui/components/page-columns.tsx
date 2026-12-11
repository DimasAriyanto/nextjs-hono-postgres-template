'use client';

import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { Home } from 'lucide-react';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import dayjs from '@/libs/dayjs';
import type { TPageEntry, TPageSummary } from '@/modules/page-builder/contracts';
import { LanguageBadges, publicPath, VersionActions } from './versions';

interface PageColumnsProps {
	onSettings: (page: TPageEntry) => void;
	onUnpublish: (page: TPageEntry) => void;
	onDelete: (page: TPageEntry) => void;
	canManage: boolean;
	page: number;
	limit: number;
}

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
		id: 'languages',
		header: 'Languages',
		cell: ({ row }) => <LanguageBadges type="page" versions={row.original.translations} canManage={canManage} />,
		enableSorting: false,
	},
	{
		accessorKey: 'updated_at',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
		cell: ({ row }) => <span className="text-sm whitespace-nowrap">{dayjs.utc(row.original.updated_at).local().format('DD MMM YYYY')}</span>,
	},
	{
		id: 'actions',
		header: 'Actions',
		cell: ({ row }) => (
			<VersionActions type="page" versions={row.original.translations} canManage={canManage} onSettings={onSettings} onUnpublish={onUnpublish} onDelete={onDelete} />
		),
		enableSorting: false,
	},
];
