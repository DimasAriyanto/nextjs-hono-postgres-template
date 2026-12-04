'use client';

import type { ReactNode } from 'react';
import { type LegacyColumnDef as ColumnDef } from '@tanstack/react-table/legacy';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { formatCurrency } from '@/libs/currency';
import dayjs from '@/libs/dayjs';
import type { TAppointment } from '@/modules/appointment/contracts';
import { AppointmentStatus } from './appointment-status';

interface AppointmentColumnsProps {
	renderActions: (appointment: TAppointment) => ReactNode;
	page: number;
	limit: number;
}

export const createAppointmentColumns = ({ renderActions, page, limit }: AppointmentColumnsProps): ColumnDef<TAppointment>[] => [
	{
		id: 'no',
		header: 'No',
		cell: ({ row }) => <span className="text-sm text-muted-foreground">{(page - 1) * limit + row.index + 1}</span>,
		meta: { shrink: true },
		enableSorting: false,
		enableHiding: false,
	},
	{
		accessorKey: 'date',
		header: ({ column }) => <DataTableColumnHeader column={column} title="When" />,
		cell: ({ row }) => (
			<div className="whitespace-nowrap">
				<p className="font-medium">{dayjs(row.original.date).format('DD MMM YYYY')}</p>
				<p className="text-xs text-muted-foreground tabular-nums">{row.original.start_time} – {row.original.end_time}</p>
			</div>
		),
	},
	{
		accessorKey: 'customer_name',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
		cell: ({ row }) => (
			<div className="max-w-[220px]">
				<p className="font-medium truncate">{row.original.customer_name}</p>
				<p className="text-xs text-muted-foreground truncate">{row.original.customer_phone ?? '-'}</p>
			</div>
		),
	},
	{
		accessorKey: 'service_name',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Service" />,
		cell: ({ row }) => (
			<div className="max-w-[240px]">
				<p className="text-sm truncate">{row.original.service_name}</p>
				<p className="text-xs text-muted-foreground truncate">{row.original.resource_name}</p>
			</div>
		),
	},
	{
		accessorKey: 'price',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
		cell: ({ row }) => (
			<span className="text-sm whitespace-nowrap">{formatCurrency(row.original.price, { currency: row.original.currency })}</span>
		),
	},
	{
		accessorKey: 'status',
		header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
		cell: ({ row }) => <AppointmentStatus status={row.original.status} />,
	},
	{
		id: 'actions',
		header: 'Actions',
		cell: ({ row }) => renderActions(row.original),
		enableSorting: false,
	},
];
