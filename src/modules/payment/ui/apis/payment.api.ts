import { client, handleResponse } from '@/libs/api';
import type { TPayableInvoice, TPayment, TPaymentDetail, TPaymentMethod, TPaymentRequest, TPaymentSummary } from '@/modules/payment/contracts';
import type { ApiSuccessResponse } from '@/types/api-response';

export type TPaymentListParams = { page?: number; limit?: number; search?: string; method?: TPaymentMethod };

const payments = () => client.api.v1.payments;

export async function getPayments(params?: TPaymentListParams): Promise<ApiSuccessResponse<TPayment[]>> {
	return handleResponse<TPayment[]>(payments().$get({ query: params as Record<string, string> }));
}

export async function getPaymentById(id: string): Promise<ApiSuccessResponse<TPaymentDetail>> {
	return handleResponse<TPaymentDetail>(payments()[':id'].$get({ param: { id } }));
}

export async function getPaymentSummary(): Promise<ApiSuccessResponse<TPaymentSummary>> {
	return handleResponse<TPaymentSummary>(payments().summary.$get());
}

export async function getPayableInvoices(): Promise<ApiSuccessResponse<TPayableInvoice[]>> {
	return handleResponse<TPayableInvoice[]>(payments().lookup.invoices.$get());
}

export async function createPayment(data: TPaymentRequest): Promise<ApiSuccessResponse<TPaymentDetail>> {
	return handleResponse<TPaymentDetail>(payments().$post({ json: data }));
}

export async function voidPayment(id: string, reason: string): Promise<ApiSuccessResponse<TPaymentDetail>> {
	return handleResponse<TPaymentDetail>(
		payments()[':id'].void.$post({ param: { id }, json: { reason } } as { param: { id: string }; json: { reason: string } })
	);
}
