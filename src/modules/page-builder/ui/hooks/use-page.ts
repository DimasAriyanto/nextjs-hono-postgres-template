import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as pageApi from '@/modules/page-builder/ui/apis/page.api';
import type { TCreatePageRequest, TSavePageDocumentRequest, TUpdatePageRequest } from '@/modules/page-builder/contracts';

export const pageKeys = {
	all: ['pages'] as const,
	list: (params?: { page?: number; limit?: number; search?: string }) => [...pageKeys.all, 'list', params] as const,
	detail: (id: string) => [...pageKeys.all, 'detail', id] as const,
};

export function usePages(params?: { page?: number; limit?: number; search?: string }) {
	return useQuery({ queryKey: pageKeys.list(params), queryFn: () => pageApi.getPages(params) });
}

export function usePage(id: string) {
	// The editor works on its own copy, so refetching behind its back would only mislead
	return useQuery({ queryKey: pageKeys.detail(id), queryFn: () => pageApi.getPage(id), refetchOnWindowFocus: false, gcTime: 0 });
}

function usePageMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [...pageKeys.all, 'list'] }),
	});
}

export const useCreatePage = () => usePageMutation((data: TCreatePageRequest) => pageApi.createPage(data));
export const useUpdatePage = () => usePageMutation(({ id, data }: { id: string; data: TUpdatePageRequest }) => pageApi.updatePage(id, data));
export const useSavePageDocument = () =>
	usePageMutation(({ id, data }: { id: string; data: TSavePageDocumentRequest }) => pageApi.savePageDocument(id, data));
export const usePublishPage = () => usePageMutation((id: string) => pageApi.publishPage(id));
export const useUnpublishPage = () => usePageMutation((id: string) => pageApi.unpublishPage(id));
export const useDeletePage = () => usePageMutation((id: string) => pageApi.deletePage(id));
