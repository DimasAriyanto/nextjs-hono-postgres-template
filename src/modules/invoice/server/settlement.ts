import type { TMenuPermissionKey } from '@/constants/permissions';
import type { db } from '@/server/databases/client';
import type { TInvoiceAction } from '../contracts';

export type TTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type TManualAction = Exclude<TInvoiceAction, 'issue'>;

/**
 * Extension point for a module that records how invoices get paid (see the payment module).
 * This module works without one: invoices are then marked as paid by hand.
 */
export interface IInvoiceSettlement {
	/** Where a payment for an invoice is recorded, and the permission needed to do it */
	recordPayment: (invoiceId: string) => { url: string; permission: TMenuPermissionKey };
	/** Amount received per invoice id; invoices without payments may be left out */
	paidAmounts: (invoiceIds: string[]) => Promise<Map<string, number>>;
	/**
	 * Throws if a manual status change would contradict the recorded payments.
	 * Runs inside the change's transaction, with the invoice row locked.
	 */
	assertManualAction: (tx: TTransaction, invoice: { id: string; total: number }, action: TManualAction) => Promise<void>;
}

let settlement: IInvoiceSettlement | undefined;

export function registerInvoiceSettlement(implementation: IInvoiceSettlement) {
	settlement = implementation;
}

export const getInvoiceSettlement = () => settlement;
