import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as customerApi from '@/modules/customer/ui/apis/customer.api';
import type { TCreateCustomerRequest, TUpdateCustomerRequest } from '@/modules/customer/contracts';

export const customerKeys = {
	all: ['customers'] as const,
	list: (params?: { page?: number; limit?: number; search?: string }) => [...customerKeys.all, 'list', params] as const,
};

export function useCustomers(params?: { page?: number; limit?: number; search?: string }) {
	return useQuery({
		queryKey: customerKeys.list(params),
		queryFn: () => customerApi.getCustomers(params),
	});
}

export function useCreateCustomer(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: TCreateCustomerRequest) => customerApi.createCustomer(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: customerKeys.all });
			options?.onSuccess?.();
		},
	});
}

export function useUpdateCustomer(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: TUpdateCustomerRequest }) => customerApi.updateCustomer(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: customerKeys.all });
			options?.onSuccess?.();
		},
	});
}

export function useDeleteCustomer(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => customerApi.deleteCustomer(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: customerKeys.all });
			options?.onSuccess?.();
		},
	});
}
