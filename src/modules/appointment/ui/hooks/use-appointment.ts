import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as appointmentApi from '@/modules/appointment/ui/apis/appointment.api';
import type { TAppointmentAction, TAppointmentRequest, TResourceRequest } from '@/modules/appointment/contracts';
import { invoiceKeys } from '@/modules/invoice/ui/hooks/use-invoice';

export const appointmentKeys = {
	all: ['appointments'] as const,
	list: (params?: appointmentApi.TAppointmentListParams) => [...appointmentKeys.all, 'list', params] as const,
	detail: (id: string) => [...appointmentKeys.all, 'detail', id] as const,
	schedule: (date?: string) => [...appointmentKeys.all, 'schedule', date] as const,
	summary: () => [...appointmentKeys.all, 'summary'] as const,
	resources: () => [...appointmentKeys.all, 'resources'] as const,
	customerOptions: () => [...appointmentKeys.all, 'customer-options'] as const,
	serviceOptions: () => [...appointmentKeys.all, 'service-options'] as const,
};

export function useAppointments(params?: appointmentApi.TAppointmentListParams) {
	// Invoice status shown here changes on other screens
	return useQuery({ queryKey: appointmentKeys.list(params), queryFn: () => appointmentApi.getAppointments(params), staleTime: 0 });
}

export function useAppointment(id: string | null) {
	return useQuery({
		queryKey: appointmentKeys.detail(id ?? ''),
		queryFn: () => appointmentApi.getAppointmentById(id as string),
		enabled: !!id,
		// The edit form copies this into local state, so it must never start from a stale copy
		gcTime: 0,
	});
}

export function useSchedule(date?: string) {
	return useQuery({ queryKey: appointmentKeys.schedule(date), queryFn: () => appointmentApi.getSchedule(date), staleTime: 0 });
}

export function useAppointmentSummary() {
	return useQuery({ queryKey: appointmentKeys.summary(), queryFn: appointmentApi.getAppointmentSummary });
}

export function useResources() {
	return useQuery({ queryKey: appointmentKeys.resources(), queryFn: appointmentApi.getResources });
}

// Customers and products change on other screens, so refetch each time the form opens
export function useCustomerOptions() {
	return useQuery({ queryKey: appointmentKeys.customerOptions(), queryFn: appointmentApi.getCustomerOptions, gcTime: 0 });
}

export function useServiceOptions() {
	return useQuery({ queryKey: appointmentKeys.serviceOptions(), queryFn: appointmentApi.getServiceOptions, gcTime: 0 });
}

function useAppointmentMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<unknown>, onSuccess?: () => void) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
			onSuccess?.();
		},
	});
}

export function useSaveAppointment(options?: { onSuccess?: () => void }) {
	return useAppointmentMutation(
		({ id, data }: { id: string | null; data: TAppointmentRequest }) =>
			id ? appointmentApi.updateAppointment(id, data) : appointmentApi.createAppointment(data),
		options?.onSuccess,
	);
}

export function useAppointmentAction(options?: { onSuccess?: () => void }) {
	return useAppointmentMutation(
		({ id, action }: { id: string; action: TAppointmentAction }) => appointmentApi.applyAppointmentAction(id, action),
		options?.onSuccess,
	);
}

export function useInvoiceAppointment(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useAppointmentMutation(
		(id: string) => appointmentApi.invoiceAppointment(id),
		() => {
			queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
			options?.onSuccess?.();
		},
	);
}

export function useSaveResource(options?: { onSuccess?: () => void }) {
	return useAppointmentMutation(
		({ id, data }: { id: string | null; data: TResourceRequest }) =>
			id ? appointmentApi.updateResource(id, data) : appointmentApi.createResource(data),
		options?.onSuccess,
	);
}

export function useDeleteResource(options?: { onSuccess?: () => void }) {
	return useAppointmentMutation((id: string) => appointmentApi.deleteResource(id), options?.onSuccess);
}
