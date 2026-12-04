'use client';

import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { Ban, CircleCheck, Edit, Eye, Send, Trash2, Undo2, type LucideIcon } from 'lucide-react';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/libs/currency';
import dayjs from '@/libs/dayjs';
import { cn } from '@/libs/utils';
import type { TInvoice, TInvoiceAction, TInvoiceStatus } from '@/modules/invoice/contracts';
import { InvoiceStatus } from './invoice-status';

export type TRowAction = TInvoiceAction | 'view' | 'edit' | 'delete';

const ROW_ACTIONS: Record<TRowAction, { label: string; icon: LucideIcon; destructive?: boolean }> = {
	view: { label: 'View', icon: Eye },
	edit: { label: 'Edit', icon: Edit },
	issue: { label: 'Issue', icon: Send },
	pay: { label: 'Mark as paid', icon: CircleCheck },
	unpay: { label: 'Mark as unpaid', icon: Undo2 },
	void: { label: 'Void', icon: Ban, destructive: true },
	delete: { label: 'Delete', icon: Trash2, destructive: true },
};

const MANAGE_ACTIONS: Record<TInvoiceStatus, TRowAction[]> = {
	draft: ['edit', 'issue', 'delete'],
	issued: ['pay', 'void'],
	paid: ['unpay'],
	void: [],
};

interface InvoiceColumnsProps {
	onAction: (action: TRowAction, invoice: TInvoice) => void;
	canManage: boolean;
	page: number;
	limit: number;
}

const date = (value: string | null) => (value ? dayjs(value).format('DD MMM YYYY') : '-');

export const createInvoiceColumns = ({ onAction, canManage, page, limit }: InvoiceColumnsProps): ColumnDef<TInvoice>[] => [
	{
		id: 'no',
		header: 'No',
		cell: ({ row }) => <span className="text-sm text-muted-foreground">{(page - 1) * limit + row.index + 1}</span>,
		meta: { shrink: true },
		enableSorting: false,
		enableHiding: false,
	},
	{
		accessorKey: 'number',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Invoice" />,
		cell: ({ row }) => (
			<div className="max-w-[260px]">
				<p className="font-medium whitespace-nowrap">{row.original.number ?? 'Draft'}</p>
				<p className="text-xs text-muted-foreground truncate">{row.original.customer_name}</p>
			</div>
		),
	},
	{
		accessorKey: 'issue_date',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Date" />,
		cell: ({ row }) => <span className="text-sm whitespace-nowrap">{date(row.original.issue_date)}</span>,
	},
	{
		accessorKey: 'due_date',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Due" />,
		cell: ({ row }) => <span className="text-sm whitespace-nowrap">{date(row.original.due_date)}</span>,
	},
	{
		accessorKey: 'total',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Total" />,
		cell: ({ row }) => (
			<span className="text-sm whitespace-nowrap">{formatCurrency(row.original.total, { currency: row.original.currency })}</span>
		),
	},
	{
		accessorKey: 'status',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
		cell: ({ row }) => <InvoiceStatus invoice={row.original} />,
	},
	{
		id: 'actions',
		header: 'Actions',
		cell: ({ row }) => (
			<div className="flex items-center space-x-1">
				{(['view', ...(canManage ? MANAGE_ACTIONS[row.original.status] : [])] as TRowAction[]).map((action) => {
					const { label, icon: ActionIcon, destructive } = ROW_ACTIONS[action];
					return (
						<Button
							key={action}
							variant="ghost"
							size="sm"
							onClick={() => onAction(action, row.original)}
							className={cn('h-8 w-8 p-0', destructive && 'text-red-500 hover:text-red-700')}
							title={label}
							aria-label={label}
						>
							<ActionIcon className="w-4 h-4" />
						</Button>
					);
				})}
			</div>
		),
		enableSorting: false,
	},
];
