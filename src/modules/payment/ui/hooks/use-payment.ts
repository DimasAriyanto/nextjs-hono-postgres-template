import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invoiceKeys } from '@/modules/invoice/ui/hooks/use-invoice';
import * as paymentApi from '@/modules/payment/ui/apis/payment.api';
import type { TPaymentRequest } from '@/modules/payment/contracts';

export const paymentKeys = {
	all: ['payments'] as const,
	list: (params?: paymentApi.TPaymentListParams) => [...paymentKeys.all, 'list', params] as const,
	detail: (id: string) => [...paymentKeys.all, 'detail', id] as const,
	summary: () => [...paymentKeys.all, 'summary'] as const,
	payableInvoices: () => [...paymentKeys.all, 'payable-invoices'] as const,
};

export function usePayments(params?: paymentApi.TPaymentListParams) {
	return useQuery({ queryKey: paymentKeys.list(params), queryFn: () => paymentApi.getPayments(params) });
}

export function usePayment(id: string | null) {
	return useQuery({
		queryKey: paymentKeys.detail(id ?? ''),
		queryFn: () => paymentApi.getPaymentById(id as string),
		enabled: !!id,
		// A receipt shows the invoice's current balance
		gcTime: 0,
	});
}

export function usePaymentSummary() {
	return useQuery({ queryKey: paymentKeys.summary(), queryFn: paymentApi.getPaymentSummary });
}

export function usePayableInvoices(enabled: boolean) {
	return useQuery({ queryKey: paymentKeys.payableInvoices(), queryFn: paymentApi.getPayableInvoices, enabled, gcTime: 0 });
}

function usePaymentMutation<TVariables, TResult>(mutationFn: (variables: TVariables) => Promise<TResult>) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: paymentKeys.all });
			// A payment changes its invoice's status and balance
			queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
		},
	});
}

export function useRecordPayment() {
	return usePaymentMutation((data: TPaymentRequest) => paymentApi.createPayment(data));
}

export function useVoidPayment() {
	return usePaymentMutation(({ id, reason }: { id: string; reason: string }) => paymentApi.voidPayment(id, reason));
}
