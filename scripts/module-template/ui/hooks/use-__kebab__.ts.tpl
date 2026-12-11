import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TCreate__Pascal__Request, TUpdate__Pascal__Request } from '@/modules/__kebab__/contracts';
import * as api from '@/modules/__kebab__/ui/apis/__kebab__.api';

const keys = {
	all: ['__kebabs__'] as const,
	list: (params?: object) => ['__kebabs__', 'list', params] as const,
};

export const use__Pascals__ = (params?: { page?: number; limit?: number; search?: string }) =>
	useQuery({ queryKey: keys.list(params), queryFn: () => api.get__Pascals__(params) });

/** A change that makes the lists load again */
function useChange<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
	const queryClient = useQueryClient();

	return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.all }) });
}

export const useSave__Pascal__ = () =>
	useChange(({ id, data }: { id?: string; data: TCreate__Pascal__Request | TUpdate__Pascal__Request }) =>
		id ? api.update__Pascal__(id, data) : api.create__Pascal__(data as TCreate__Pascal__Request),
	);

export const useDelete__Pascal__ = () => useChange((id: string) => api.delete__Pascal__(id));
