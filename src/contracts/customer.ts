import { z } from 'zod';

// ============================================
// REQUEST SCHEMAS
// ============================================

// Optional text fields accept '' or null so a saved value can be cleared from the form
const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();

const customerFields = {
	name: z.string().trim().min(1, 'Name is required').max(255),
	email: z.union([z.literal(''), z.string().trim().email('Invalid email format').max(255)]).nullable().optional(),
	phone: optionalText(30),
	company: optionalText(255),
	address: optionalText(1000),
	notes: optionalText(2000),
	is_active: z.boolean().optional(),
};

/**
 * Create customer request schema
 */
export const createCustomerSchema = z.object(customerFields);

export type TCreateCustomerRequest = z.infer<typeof createCustomerSchema>;

/**
 * Update customer request schema
 */
export const updateCustomerSchema = z.object(customerFields).partial();

export type TUpdateCustomerRequest = z.infer<typeof updateCustomerSchema>;

// ============================================
// RESPONSE SCHEMAS
// ============================================

export const customerSchema = z.object({
	id: z.string(),
	name: z.string(),
	email: z.string().nullable(),
	phone: z.string().nullable(),
	company: z.string().nullable(),
	address: z.string().nullable(),
	notes: z.string().nullable(),
	is_active: z.boolean(),
	created_at: z.string(),
	updated_at: z.string(),
	created_by: z.string().nullable().optional(),
	updated_by: z.string().nullable().optional(),
});

export type TCustomer = z.infer<typeof customerSchema>;
