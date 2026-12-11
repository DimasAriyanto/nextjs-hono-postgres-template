import { z } from 'zod';

const __camel__Fields = {
	name: z.string().trim().min(1, 'Name is required').max(255),
	// '' or null clears a saved value
	description: z.string().trim().max(2000).nullable().optional(),
	is_active: z.boolean().optional(),
};

export const create__Pascal__Schema = z.object(__camel__Fields);
export type TCreate__Pascal__Request = z.infer<typeof create__Pascal__Schema>;

export const update__Pascal__Schema = z.object(__camel__Fields).partial();
export type TUpdate__Pascal__Request = z.infer<typeof update__Pascal__Schema>;

export type T__Pascal__ = {
	id: string;
	name: string;
	description: string | null;
	is_active: boolean;
	created_at: string;
	updated_at: string;
};
