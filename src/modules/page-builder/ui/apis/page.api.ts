import { ApiError, client, handleResponse } from '@/libs/api';
import type {
	TCreatePageRequest,
	TPage,
	TPageSummary,
	TPublicPage,
	TSavePageDocumentRequest,
	TUpdatePageRequest,
} from '@/modules/page-builder/contracts';
import type { TContentLocale } from '@/contracts';
import type { ApiSuccessResponse } from '@/types/api-response';

const pages = () => client.api.v1.pages;

export async function getPages(params?: { page?: number; limit?: number; search?: string }): Promise<ApiSuccessResponse<TPageSummary[]>> {
	return handleResponse<TPageSummary[]>(pages().$get({ query: params as Record<string, string> }));
}

export async function getPage(id: string): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(pages()[':id'].$get({ param: { id } }));
}

export async function createPage(data: TCreatePageRequest): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(pages().$post({ json: data }));
}

export async function updatePage(id: string, data: TUpdatePageRequest): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(pages()[':id'].$put({ param: { id }, json: data } as { param: { id: string }; json: TUpdatePageRequest }));
}

export async function savePageDocument(id: string, data: TSavePageDocumentRequest): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(
		pages()[':id'].document.$put({ param: { id }, json: data } as { param: { id: string }; json: TSavePageDocumentRequest }),
	);
}

export async function publishPage(id: string): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(pages()[':id'].publish.$post({ param: { id } }));
}

export async function unpublishPage(id: string): Promise<ApiSuccessResponse<TPage>> {
	return handleResponse<TPage>(pages()[':id'].unpublish.$post({ param: { id } }));
}

export async function deletePage(id: string): Promise<ApiSuccessResponse<null>> {
	return handleResponse<null>(pages()[':id'].$delete({ param: { id } }));
}

// ---------- public ----------

export async function getPublicHomePage(locale: TContentLocale): Promise<TPublicPage | null> {
	const { data } = await handleResponse<TPublicPage | null>(pages().public.home.$get({ query: { locale } }));

	return data;
}

/** `null` instead of an error on 404, so the page can call notFound() */
export async function getPublicPage(slug: string, locale: TContentLocale): Promise<TPublicPage | null> {
	try {
		// The client types only the path parameter, the query is passed through all the same
		const args = { param: { slug }, query: { locale } } as { param: { slug: string } };
		const { data } = await handleResponse<TPublicPage>(pages().public.slug[':slug'].$get(args));
		return data;
	} catch (error) {
		if (error instanceof ApiError && error.isNotFound()) return null;
		throw error;
	}
}
