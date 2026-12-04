'use client';

import { useState } from 'react';
import { parseAsInteger, parseAsStringLiteral, useQueryState } from 'nuqs';
import { Package, Plus } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthContext } from '@/contexts/auth-context';
import { RENTAL_STATUSES, RENTAL_STATUS_LABELS, type TRental } from '@/modules/rental/contracts';
import { useRentals, useUnits } from '@/modules/rental/ui/hooks/use-rental';
import { useRentalActions } from './rental-actions';
import { RentalAvailability } from './rental-availability';
import { createRentalColumns } from './rental-columns';
import { RentalFormModal, type TRentalDefaults } from './rental-form-modal';
import { UnitDialog } from './unit-dialog';

const VIEWS = ['availability', 'list'] as const;
const viewParser = parseAsStringLiteral(VIEWS).withDefault('availability');
const statusParser = parseAsStringLiteral(RENTAL_STATUSES);
const ALL = 'all';

function ListFilters() {
	const [status, setStatus] = useQueryState('status', statusParser);
	const [unitId, setUnitId] = useQueryState('unit');
	const [, setPage] = useQueryState('page', parseAsInteger);
	const units = useUnits().data?.data ?? [];

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Select
				value={status ?? ALL}
				onValueChange={(value) => {
					setStatus(RENTAL_STATUSES.find((candidate) => candidate === value) ?? null);
					setPage(null);
				}}
			>
				<SelectTrigger className="h-8 w-[140px]" aria-label="Filter by status">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={ALL}>All statuses</SelectItem>
					{RENTAL_STATUSES.map((value) => (
						<SelectItem key={value} value={value}>{RENTAL_STATUS_LABELS[value]}</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Select
				value={unitId ?? ALL}
				onValueChange={(value) => {
					setUnitId(value === ALL ? null : value);
					setPage(null);
				}}
			>
				<SelectTrigger className="h-8 w-[180px]" aria-label="Filter by unit">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={ALL}>All units</SelectItem>
					{units.map((unit) => (
						<SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
}

export function RentalListWrapper() {
	const [form, setForm] = useState<{ isOpen: boolean; rentalId: string | null; defaults?: TRentalDefaults }>({
		isOpen: false,
		rentalId: null,
	});
	const [showUnits, setShowUnits] = useState(false);
	const [view, setView] = useQueryState('view', viewParser);
	const [from, setFrom] = useQueryState('from');
	const [keywords] = useQueryState('keywords');
	const [status] = useQueryState('status', statusParser);
	const [unitId] = useQueryState('unit');
	const [page] = useQueryState('page', parseAsInteger.withDefault(1));
	const [limit] = useQueryState('limit', parseAsInteger.withDefault(10));

	const { role, permissions } = useAuthContext();
	const canManage = role === 'admin' || (permissions ?? []).includes('menu.rental.manage');

	const { data, isLoading, isError } = useRentals({
		page,
		limit,
		search: keywords ?? undefined,
		status: status ?? undefined,
		unit_id: unitId ?? undefined,
	});

	const book = (defaults?: TRentalDefaults) => setForm({ isOpen: true, rentalId: null, defaults });
	const { renderActions, dialog } = useRentalActions((rental: TRental) => setForm({ isOpen: true, rentalId: rental.id }));
	const columns = createRentalColumns({ renderActions, page, limit });

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Booking' }, { label: 'Rental' }]}
				title="Rental"
				description="Rent out rooms, vehicles or equipment by the day."
			/>

			<Tabs value={view} onValueChange={(value) => setView(VIEWS.find((candidate) => candidate === value) ?? null)}>
				<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
					<TabsList>
						<TabsTrigger value="availability">Availability</TabsTrigger>
						<TabsTrigger value="list">All rentals</TabsTrigger>
					</TabsList>
					{canManage && (
						<div className="flex items-center gap-2">
							<Button variant="outline" size="sm" onClick={() => setShowUnits(true)}>
								<Package className="w-4 h-4 mr-2" />
								Units
							</Button>
							<Button size="sm" onClick={() => book()}>
								<Plus className="w-4 h-4 mr-2" />
								New Rental
							</Button>
						</div>
					)}
				</div>

				<TabsContent value="availability">
					<RentalAvailability from={from} onFromChange={setFrom} onBook={canManage ? book : undefined} />
				</TabsContent>
				<TabsContent value="list">
					<DataTable
						columns={columns}
						data={data?.data ?? []}
						meta={{ limit, total: data?.meta?.pagination?.total ?? 0 }}
						FilterComp={ListFilters}
						isError={isError}
						isLoading={isLoading}
					/>
				</TabsContent>
			</Tabs>

			<RentalFormModal
				isOpen={form.isOpen}
				rentalId={form.rentalId}
				defaults={form.defaults}
				onClose={() => setForm((current) => ({ ...current, isOpen: false }))}
			/>
			<UnitDialog isOpen={showUnits} onClose={() => setShowUnits(false)} />
			{dialog}
		</>
	);
}
