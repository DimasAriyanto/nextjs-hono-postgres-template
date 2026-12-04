'use client';

import { ReceiptDialog, type ReceiptProps } from '@/components/receipt';
import { useSettings } from '@/features/setting/hooks/use-setting';
import { formatCurrency } from '@/libs/currency';
import { PAYMENT_METHOD_LABELS, type TPaymentDetail } from '@/modules/payment/contracts';
import { usePayment } from '@/modules/payment/ui/hooks/use-payment';

type TBusiness = Pick<ReceiptProps, 'businessName' | 'businessAddress' | 'businessPhone'>;

function toReceiptProps(payment: TPaymentDetail, business: TBusiness): ReceiptProps {
	const money = (value: number) => formatCurrency(value, { currency: payment.currency });
	const balance = Math.max(0, Math.round((payment.invoice_total - payment.invoice_paid) * 100) / 100);

	return {
		...business,
		receiptNumber: payment.voided_at ? `${payment.number} (VOID)` : payment.number,
		// Midday keeps a date-only value on the same day when the print template applies a timezone
		date: `${payment.paid_on}T12:00:00`,
		dateOnly: true,
		currency: payment.currency,
		channel: 'Invoice',
		items: [{ name: `${payment.invoice_number} — ${payment.customer_name}`, quantity: 1, price: payment.amount, total: payment.amount }],
		subtotal: payment.amount,
		total: payment.amount,
		payment: { method: PAYMENT_METHOD_LABELS[payment.method], amount: payment.amount },
		footer: [
			payment.reference && `Ref: ${payment.reference}`,
			`Invoice total ${money(payment.invoice_total)} · Paid to date ${money(payment.invoice_paid)} · Balance ${money(balance)}`,
		]
			.filter(Boolean)
			.join(' · '),
	};
}

export function PaymentReceiptDialog({ paymentId, onClose }: { paymentId: string | null; onClose: () => void }) {
	const payment = usePayment(paymentId).data?.data;
	const settings = useSettings().data?.data;

	if (!paymentId || !payment || !settings) return null;

	return (
		<ReceiptDialog
			open
			onOpenChange={(open) => !open && onClose()}
			receiptData={toReceiptProps(payment, {
				businessName: settings.app_name,
				businessAddress: settings.address ?? undefined,
				businessPhone: settings.contact_phone ?? undefined,
			})}
		/>
	);
}
