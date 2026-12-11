import { client, handleResponse } from '@/libs/api';
import type { T__Pascal__, TCreate__Pascal__Request, TUpdate__Pascal__Request } from '@/modules/__kebab__/contracts';

const endpoint = () => client.api.v1['__kebabs__'];

export const get__Pascals__ = (params?: { page?: number; limit?: number; search?: string }) =>
	handleResponse<T__Pascal__[]>(endpoint().$get({ query: params as Record<string, string> }));

export const create__Pascal__ = (json: TCreate__Pascal__Request) => handleResponse<T__Pascal__>(endpoint().$post({ json }));

export const update__Pascal__ = (id: string, json: TUpdate__Pascal__Request) =>
	handleResponse<T__Pascal__>(endpoint()[':id'].$put({ param: { id }, json } as { param: { id: string }; json: TUpdate__Pascal__Request }));

export const delete__Pascal__ = (id: string) => handleResponse<null>(endpoint()[':id'].$delete({ param: { id } }));
