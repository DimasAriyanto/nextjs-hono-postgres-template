import { client, handleResponse } from '@/libs/api';
import type {
	TAppointment,
	TAppointmentAction,
	TAppointmentCustomerOption,
	TAppointmentRequest,
	TAppointmentSchedule,
	TAppointmentServiceOption,
	TAppointmentStatus,
	TAppointmentSummary,
	TResource,
	TResourceRequest,
} from '@/modules/appointment/contracts';
import type { ApiSuccessResponse } from '@/types/api-response';

export type TAppointmentListParams = {
	page?: number;
	limit?: number;
	search?: string;
	status?: TAppointmentStatus;
	resource_id?: string;
	date?: string;
};

const appointments = () => client.api.v1.appointments;

export async function getAppointments(params?: TAppointmentListParams): Promise<ApiSuccessResponse<TAppointment[]>> {
	return handleResponse<TAppointment[]>(appointments().$get({ query: params as Record<string, string> }));
}

export async function getAppointmentById(id: string): Promise<ApiSuccessResponse<TAppointment>> {
	return handleResponse<TAppointment>(appointments()[':id'].$get({ param: { id } }));
}

export async function getSchedule(date?: string): Promise<ApiSuccessResponse<TAppointmentSchedule>> {
	return handleResponse<TAppointmentSchedule>(
		appointments().schedule.$get({ query: date ? { date } : {} } as { query: Record<string, string> })
	);
}

export async function getAppointmentSummary(): Promise<ApiSuccessResponse<TAppointmentSummary>> {
	return handleResponse<TAppointmentSummary>(appointments().summary.$get());
}

export async function getCustomerOptions(): Promise<ApiSuccessResponse<TAppointmentCustomerOption[]>> {
	return handleResponse<TAppointmentCustomerOption[]>(appointments().lookup.customers.$get());
}

export async function getServiceOptions(): Promise<ApiSuccessResponse<TAppointmentServiceOption[]>> {
	return handleResponse<TAppointmentServiceOption[]>(appointments().lookup.services.$get());
}

export async function createAppointment(data: TAppointmentRequest): Promise<ApiSuccessResponse<TAppointment>> {
	return handleResponse<TAppointment>(appointments().$post({ json: data }));
}

export async function updateAppointment(id: string, data: TAppointmentRequest): Promise<ApiSuccessResponse<TAppointment>> {
	return handleResponse<TAppointment>(
		appointments()[':id'].$put({ param: { id }, json: data } as { param: { id: string }; json: TAppointmentRequest })
	);
}

export async function applyAppointmentAction(id: string, action: TAppointmentAction): Promise<ApiSuccessResponse<TAppointment>> {
	return handleResponse<TAppointment>(
		appointments()[':id'].actions.$post({ param: { id }, json: { action } } as { param: { id: string }; json: { action: TAppointmentAction } })
	);
}

export async function invoiceAppointment(id: string): Promise<ApiSuccessResponse<TAppointment>> {
	return handleResponse<TAppointment>(appointments()[':id'].invoice.$post({ param: { id } }));
}

export async function getResources(): Promise<ApiSuccessResponse<TResource[]>> {
	return handleResponse<TResource[]>(appointments().resources.$get());
}

export async function createResource(data: TResourceRequest): Promise<ApiSuccessResponse<TResource>> {
	return handleResponse<TResource>(appointments().resources.$post({ json: data }));
}

export async function updateResource(id: string, data: TResourceRequest): Promise<ApiSuccessResponse<TResource>> {
	return handleResponse<TResource>(
		appointments().resources[':id'].$put({ param: { id }, json: data } as { param: { id: string }; json: TResourceRequest })
	);
}

export async function deleteResource(id: string): Promise<ApiSuccessResponse<null>> {
	return handleResponse<null>(appointments().resources[':id'].$delete({ param: { id } }));
}
