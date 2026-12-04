import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as categoryApi from '@/modules/product/ui/apis/product-category.api';
import { productKeys } from './use-product';
import type { TProductCategoryRequest } from '@/modules/product/contracts';

export const productCategoryKeys = {
	all: ['product-categories'] as const,
	list: () => [...productCategoryKeys.all, 'list'] as const,
};

export function useProductCategories() {
	return useQuery({
		queryKey: productCategoryKeys.list(),
		queryFn: () => categoryApi.getProductCategories(),
	});
}

export function useCreateProductCategory(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: TProductCategoryRequest) => categoryApi.createProductCategory(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: productCategoryKeys.all });
			queryClient.invalidateQueries({ queryKey: productKeys.all });
			options?.onSuccess?.();
		},
	});
}

export function useUpdateProductCategory(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: TProductCategoryRequest }) => categoryApi.updateProductCategory(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: productCategoryKeys.all });
			queryClient.invalidateQueries({ queryKey: productKeys.all });
			options?.onSuccess?.();
		},
	});
}

export function useDeleteProductCategory(options?: { onSuccess?: () => void }) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => categoryApi.deleteProductCategory(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: productCategoryKeys.all });
			queryClient.invalidateQueries({ queryKey: productKeys.all });
			options?.onSuccess?.();
		},
	});
}
