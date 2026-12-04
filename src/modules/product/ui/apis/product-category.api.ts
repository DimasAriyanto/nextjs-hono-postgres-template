import { client, handleResponse } from '@/libs/api';
import type { TProductCategory, TProductCategoryRequest } from '@/modules/product/contracts';
import type { ApiSuccessResponse } from '@/types/api-response';

export async function getProductCategories(): Promise<ApiSuccessResponse<TProductCategory[]>> {
	return handleResponse<TProductCategory[]>(client.api.v1['product-categories'].$get());
}

export async function createProductCategory(data: TProductCategoryRequest): Promise<ApiSuccessResponse<TProductCategory>> {
	return handleResponse<TProductCategory>(client.api.v1['product-categories'].$post({ json: data }));
}

export async function updateProductCategory(id: string, data: TProductCategoryRequest): Promise<ApiSuccessResponse<TProductCategory>> {
	return handleResponse<TProductCategory>(
		client.api.v1['product-categories'][':id'].$put({ param: { id }, json: data } as { param: { id: string }; json: TProductCategoryRequest })
	);
}

export async function deleteProductCategory(id: string): Promise<ApiSuccessResponse<null>> {
	return handleResponse<null>(client.api.v1['product-categories'][':id'].$delete({ param: { id } }));
}
