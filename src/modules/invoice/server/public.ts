// What other modules may use from this one. Everything else in server/ is private.
import { invoiceRepository } from './repository';
import { invoiceService } from './service';
import type { TInsertInvoice } from './schema';
import type { TTransaction } from '@/server/events';

export { invoiceStatusChanged } from './events';
export { InvoicesTable, type TSelectInvoice } from './schema';
export { registerInvoiceSettlement, type IInvoiceSettlement } from './settlement';

export const createInvoice = (data: Parameters<typeof invoiceService.createInvoice>[0]) => invoiceService.createInvoice(data);

/** Only a draft can be deleted */
export const deleteInvoice = (id: string) => invoiceService.deleteInvoice(id);

/** Choices for a form that ends in an invoice, so it does not require customer/product permissions */
export const getCustomerOptions = () => invoiceService.getCustomerOptions();
export const getProductOptions = () => invoiceService.getProductOptions();

/** Every invoice still waiting to be paid */
export const listIssuedInvoices = () => invoiceRepository.findIssued();

/** Locks the invoice row until the transaction ends */
export const lockInvoice = (tx: TTransaction, id: string) => invoiceRepository.lock(tx, id);

export const setInvoiceStatus = (tx: TTransaction, id: string, data: Pick<TInsertInvoice, 'status' | 'paid_at' | 'updated_by'>) =>
	invoiceRepository.setStatus(tx, id, data);
