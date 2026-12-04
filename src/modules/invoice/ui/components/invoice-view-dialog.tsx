'use client';

import { InvoiceDialog, type InvoiceProps } from '@/components/invoice';
import { useSettings } from '@/features/setting/hooks/use-setting';
import type { TInvoiceDetail } from '@/modules/invoice/contracts';
import { useInvoice } from '@/modules/invoice/ui/hooks/use-invoice';

// Midday keeps a date-only value on the same day when the shared print template applies a timezone
const atMidday = (date: string) => `${date}T12:00:00`;

function toInvoiceProps(invoice: TInvoiceDetail, from: InvoiceProps['from']): InvoiceProps {
	const number = invoice.number ?? 'DRAFT';

	return {
		type: 'sale',
		invoiceNumber: invoice.status === 'void' ? `${number} (VOID)` : number,
		invoiceDate: atMidday(invoice.issue_date),
		dueDate: invoice.due_date ? atMidday(invoice.due_date) : undefined,
		from,
		to: {
			name: invoice.customer_name,
			address: invoice.customer_address ?? undefined,
			phone: invoice.customer_phone ?? undefined,
			email: invoice.customer_email ?? undefined,
		},
		items: invoice.items.map((item) => ({
			name: item.name,
			description: [item.description, item.unit && `Unit: ${item.unit}`].filter(Boolean).join(' · ') || undefined,
			quantity: item.quantity,
			unitPrice: item.unit_price,
			total: item.total,
		})),
		currency: invoice.currency,
		subtotal: invoice.subtotal,
		discount: invoice.discount,
		tax: invoice.tax_amount,
		total: invoice.total,
		amountPaid: invoice.status === 'issued' ? (invoice.paid_amount ?? undefined) : undefined,
		isPaid: invoice.status === 'issued' || invoice.status === 'paid' ? invoice.status === 'paid' : undefined,
		paymentDate: invoice.paid_at ? `${invoice.paid_at.replace(' ', 'T')}Z` : undefined,
		notes: invoice.notes ?? undefined,
	};
}

export function InvoiceViewDialog({ invoiceId, onClose }: { invoiceId: string | null; onClose: () => void }) {
	const invoice = useInvoice(invoiceId).data?.data;
	const settings = useSettings().data?.data;

	if (!invoiceId || !invoice || !settings) return null;

	return (
		<InvoiceDialog
			open
			onOpenChange={(open) => !open && onClose()}
			invoiceData={toInvoiceProps(invoice, {
				name: settings.app_name,
				address: settings.address ?? undefined,
				phone: settings.contact_phone ?? undefined,
				email: settings.contact_email ?? undefined,
			})}
		/>
	);
}
