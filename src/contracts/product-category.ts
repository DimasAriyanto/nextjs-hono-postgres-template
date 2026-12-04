import { z } from 'zod';

// ============================================
// REQUEST SCHEMAS
// ============================================

/**
 * Create / rename product category request schema
 */
export const productCategoryRequestSchema = z.object({
	name: z.string().trim().min(1, 'Name is required').max(100),
});

export type TProductCategoryRequest = z.infer<typeof productCategoryRequestSchema>;

// ============================================
// RESPONSE SCHEMAS
// ============================================

export const productCategorySchema = z.object({
	id: z.string(),
	name: z.string(),
	created_at: z.string(),
	updated_at: z.string(),
	created_by: z.string().nullable().optional(),
	updated_by: z.string().nullable().optional(),
});

export type TProductCategory = z.infer<typeof productCategorySchema>;
