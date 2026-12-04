import { StatusBadge } from '@/components/ui/status-badge';
import dayjs, { getAppTimezone } from '@/libs/dayjs';
import type { TInvoice } from '@/modules/invoice/contracts';

/** Today in the app's timezone, as YYYY-MM-DD */
export const today = () => dayjs().tz(getAppTimezone()).format('YYYY-MM-DD');

/** "Overdue" is derived from the due date rather than stored */
export function InvoiceStatus({ invoice }: { invoice: TInvoice }) {
	if (invoice.status === 'issued' && invoice.due_date && invoice.due_date < today()) {
		return <StatusBadge status="overdue" />;
	}
	if (invoice.status === 'issued' && invoice.paid_amount) return <StatusBadge status="partially_paid" />;
	if (invoice.status === 'issued') return <StatusBadge variant="processing">Issued</StatusBadge>;
	if (invoice.status === 'void') return <StatusBadge variant="cancelled">Void</StatusBadge>;

	return <StatusBadge status={invoice.status} />;
}
