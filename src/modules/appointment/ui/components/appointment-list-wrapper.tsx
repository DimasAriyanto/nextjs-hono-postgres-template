'use client';

import { useState } from 'react';
import { parseAsInteger, parseAsStringLiteral, useQueryState } from 'nuqs';
import { Plus, Users } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthContext } from '@/contexts/auth-context';
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_LABELS, type TAppointment } from '@/modules/appointment/contracts';
import { useAppointments, useResources } from '@/modules/appointment/ui/hooks/use-appointment';
import { useAppointmentActions } from './appointment-actions';
import { createAppointmentColumns } from './appointment-columns';
import { AppointmentFormModal, type TAppointmentDefaults } from './appointment-form-modal';
import { AppointmentSchedule } from './appointment-schedule';
import { ResourceDialog } from './resource-dialog';

const VIEWS = ['schedule', 'list'] as const;
const viewParser = parseAsStringLiteral(VIEWS).withDefault('schedule');
const statusParser = parseAsStringLiteral(APPOINTMENT_STATUSES);
const ALL = 'all';

function ListFilters() {
	const [status, setStatus] = useQueryState('status', statusParser);
	const [resourceId, setResourceId] = useQueryState('resource');
	const [date, setDate] = useQueryState('date');
	const [, setPage] = useQueryState('page', parseAsInteger);
	const resources = useResources().data?.data ?? [];

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Select
				value={status ?? ALL}
				onValueChange={(value) => {
					setStatus(APPOINTMENT_STATUSES.find((candidate) => candidate === value) ?? null);
					setPage(null);
				}}
			>
				<SelectTrigger className="h-8 w-[140px]" aria-label="Filter by status">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={ALL}>All statuses</SelectItem>
					{APPOINTMENT_STATUSES.map((value) => (
						<SelectItem key={value} value={value}>{APPOINTMENT_STATUS_LABELS[value]}</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Select
				value={resourceId ?? ALL}
				onValueChange={(value) => {
					setResourceId(value === ALL ? null : value);
					setPage(null);
				}}
			>
				<SelectTrigger className="h-8 w-[160px]" aria-label="Filter by resource">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={ALL}>All resources</SelectItem>
					{resources.map((resource) => (
						<SelectItem key={resource.id} value={resource.id}>{resource.name}</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Input
				type="date"
				aria-label="Filter by date"
				className="h-8 w-auto"
				value={date ?? ''}
				onChange={(e) => {
					setDate(e.target.value || null);
					setPage(null);
				}}
			/>
		</div>
	);
}

export function AppointmentListWrapper() {
	const [form, setForm] = useState<{ isOpen: boolean; appointmentId: string | null; defaults?: TAppointmentDefaults }>({
		isOpen: false,
		appointmentId: null,
	});
	const [showResources, setShowResources] = useState(false);
	const [view, setView] = useQueryState('view', viewParser);
	/** Day shown on the schedule, separate from the list's date filter */
	const [day, setDay] = useQueryState('day');
	const [date] = useQueryState('date');
	const [keywords] = useQueryState('keywords');
	const [status] = useQueryState('status', statusParser);
	const [resourceId] = useQueryState('resource');
	const [page] = useQueryState('page', parseAsInteger.withDefault(1));
	const [limit] = useQueryState('limit', parseAsInteger.withDefault(10));

	const { role, permissions } = useAuthContext();
	const canManage = role === 'admin' || (permissions ?? []).includes('menu.appointment.manage');

	const { data, isLoading, isError } = useAppointments({
		page,
		limit,
		search: keywords ?? undefined,
		status: status ?? undefined,
		resource_id: resourceId ?? undefined,
		date: date ?? undefined,
	});

	const book = (defaults?: TAppointmentDefaults) => setForm({ isOpen: true, appointmentId: null, defaults });
	const { renderActions, dialog } = useAppointmentActions((appointment: TAppointment) =>
		setForm({ isOpen: true, appointmentId: appointment.id }),
	);
	const columns = createAppointmentColumns({ renderActions, page, limit });

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Booking' }, { label: 'Appointment' }]}
				title="Appointment"
				description="Book time slots for your staff, rooms or fields."
			/>

			<Tabs value={view} onValueChange={(value) => setView(VIEWS.find((candidate) => candidate === value) ?? null)}>
				<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
					<TabsList>
						<TabsTrigger value="schedule">Schedule</TabsTrigger>
						<TabsTrigger value="list">All appointments</TabsTrigger>
					</TabsList>
					{canManage && (
						<div className="flex items-center gap-2">
							<Button variant="outline" size="sm" onClick={() => setShowResources(true)}>
								<Users className="w-4 h-4 mr-2" />
								Resources
							</Button>
							<Button size="sm" onClick={() => book(view === 'schedule' && day ? { date: day } : undefined)}>
								<Plus className="w-4 h-4 mr-2" />
								New Appointment
							</Button>
						</div>
					)}
				</div>

				<TabsContent value="schedule">
					<AppointmentSchedule date={day} onDateChange={setDay} renderActions={renderActions} onBook={canManage ? book : undefined} />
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

			<AppointmentFormModal
				isOpen={form.isOpen}
				appointmentId={form.appointmentId}
				defaults={form.defaults}
				onClose={() => setForm((current) => ({ ...current, isOpen: false }))}
			/>
			<ResourceDialog isOpen={showResources} onClose={() => setShowResources(false)} />
			{dialog}
		</>
	);
}
