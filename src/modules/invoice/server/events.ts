import { defineEvent } from '@/server/events';
import type { TInvoiceStatus } from '../contracts';
import type { TSelectInvoice } from './schema';

/** An invoice was issued, paid, reopened or voided. `invoice` is the row after the change */
export const invoiceStatusChanged = defineEvent<{ invoice: TSelectInvoice; from: TInvoiceStatus }>();
