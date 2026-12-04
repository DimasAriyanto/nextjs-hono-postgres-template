import { client, handleResponse } from '@/libs/api';
import type { TCustomer, TCreateCustomerRequest, TUpdateCustomerRequest } from '@/modules/customer/contracts';
import type { ApiSuccessResponse } from '@/types/api-response';

export async function getCustomers(params?: { page?: number; limit?: number; search?: string }): Promise<ApiSuccessResponse<TCustomer[]>> {
	return handleResponse<TCustomer[]>(client.api.v1.customers.$get({ query: params as Record<string, string> }));
}

export async function createCustomer(data: TCreateCustomerRequest): Promise<ApiSuccessResponse<TCustomer>> {
	return handleResponse<TCustomer>(client.api.v1.customers.$post({ json: data }));
}

export async function updateCustomer(id: string, data: TUpdateCustomerRequest): Promise<ApiSuccessResponse<TCustomer>> {
	return handleResponse<TCustomer>(
		client.api.v1.customers[':id'].$put({ param: { id }, json: data } as { param: { id: string }; json: TUpdateCustomerRequest })
	);
}

export async function deleteCustomer(id: string): Promise<ApiSuccessResponse<null>> {
	return handleResponse<null>(client.api.v1.customers[':id'].$delete({ param: { id } }));
}
