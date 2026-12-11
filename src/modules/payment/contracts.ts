import { z } from 'zod';
import { MAX_AMOUNT } from '../invoice/contracts';

// ============================================
// REQUEST SCHEMAS
// ============================================

export const PAYMENT_METHODS = ['cash', 'bank_transfer', 'qris', 'ewallet', 'card', 'other'] as const;

export type TPaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<TPaymentMethod, string> = {
	cash: 'Cash',
	bank_transfer: 'Bank transfer',
	qris: 'QRIS',
	ewallet: 'E-wallet',
	card: 'Card',
	other: 'Other',
};

export const paymentRequestSchema = z.object({
	invoice_id: z.string().uuid('Select an invoice'),
	paid_on: z.iso.date('Invalid payment date'),
	amount: z.number().positive('Amount must be greater than 0').max(MAX_AMOUNT, 'Amount is too large'),
	method: z.enum(PAYMENT_METHODS, 'Select a payment method'),
	reference: z.string().trim().max(100).nullable().optional(),
	note: z.string().trim().max(1000).nullable().optional(),
});

export type TPaymentRequest = z.infer<typeof paymentRequestSchema>;

export const voidPaymentSchema = z.object({
	reason: z.string().trim().min(1, 'Reason is required').max(500),
});

export type TVoidPaymentRequest = z.infer<typeof voidPaymentSchema>;

// ============================================
// RESPONSE SCHEMAS
// ============================================

export const paymentSchema = z.object({
	id: z.string(),
	number: z.string(),
	invoice_id: z.string(),
	invoice_number: z.string().nullable(),
	customer_name: z.string(),
	currency: z.string(),
	paid_on: z.string(),
	amount: z.number(),
	method: z.enum(PAYMENT_METHODS),
	reference: z.string().nullable(),
	note: z.string().nullable(),
	voided_at: z.string().nullable(),
	void_reason: z.string().nullable(),
	created_at: z.string(),
});

export type TPayment = z.infer<typeof paymentSchema>;

/** A payment with the current standing of its invoice, as printed on the receipt */
export type TPaymentDetail = TPayment & { invoice_total: number; invoice_paid: number };

/** Money received in the current month, counting only the app's currency */
export type TPaymentSummary = {
	currency: string;
	/** YYYY-MM in the app's timezone */
	month: string;
	received: { count: number; amount: number };
};

export type TPayableInvoice = {
	id: string;
	number: string | null;
	customer_name: string;
	currency: string;
	total: number;
	paid: number;
};
