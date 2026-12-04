'use client';

import { useState } from 'react';
import { parseAsInteger, parseAsStringLiteral, useQueryState } from 'nuqs';
import { Plus } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthContext } from '@/contexts/auth-context';
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, type TPayment } from '@/modules/payment/contracts';
import { usePayments } from '@/modules/payment/ui/hooks/use-payment';
import { createPaymentColumns } from './payment-columns';
import { PaymentFormModal } from './payment-form-modal';
import { PaymentReceiptDialog } from './payment-receipt-dialog';
import { PaymentVoidDialog } from './payment-void-dialog';

const methodParser = parseAsStringLiteral(PAYMENT_METHODS);
const ALL = 'all';

function MethodFilter() {
	const [method, setMethod] = useQueryState('method', methodParser);
	const [, setPage] = useQueryState('page', parseAsInteger);

	return (
		<Select
			value={method ?? ALL}
			onValueChange={(value) => {
				setMethod(PAYMENT_METHODS.find((candidate) => candidate === value) ?? null);
				setPage(null);
			}}
		>
			<SelectTrigger className="h-8 w-[160px]" aria-label="Filter by method">
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value={ALL}>All methods</SelectItem>
				{PAYMENT_METHODS.map((value) => (
					<SelectItem key={value} value={value}>{PAYMENT_METHOD_LABELS[value]}</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

export function PaymentListWrapper() {
	const [isCreating, setIsCreating] = useState(false);
	const [receiptId, setReceiptId] = useState<string | null>(null);
	const [voiding, setVoiding] = useState<TPayment | null>(null);
	/** Set by the invoice list's "Record payment" link */
	const [recordInvoiceId, setRecordInvoiceId] = useQueryState('record');
	const [keywords] = useQueryState('keywords');
	const [method] = useQueryState('method', methodParser);
	const [page] = useQueryState('page', parseAsInteger.withDefault(1));
	const [limit] = useQueryState('limit', parseAsInteger.withDefault(10));

	const { role, permissions } = useAuthContext();
	const canManage = role === 'admin' || (permissions ?? []).includes('menu.payment.manage');

	const { data, isLoading, isError } = usePayments({ page, limit, search: keywords ?? undefined, method: method ?? undefined });

	const closeForm = () => {
		setIsCreating(false);
		setRecordInvoiceId(null);
	};

	const columns = createPaymentColumns({
		onReceipt: (payment) => setReceiptId(payment.id),
		onVoid: setVoiding,
		canManage,
		page,
		limit,
	});

	const CreateButton = () => (
		<Button onClick={() => setIsCreating(true)} size="sm">
			<Plus className="w-4 h-4 mr-2" />
			Record Payment
		</Button>
	);

	return (
		<>
			<PageHeader
				breadcrumbs={[{ label: 'Dashboard', href: '/gundala-admin/d' }, { label: 'Business' }, { label: 'Payment' }]}
				title="Payment"
				description="Record money received against invoices and print receipts."
			/>

			<DataTable
				columns={columns}
				data={data?.data ?? []}
				meta={{ limit, total: data?.meta?.pagination?.total ?? 0 }}
				FilterComp={MethodFilter}
				CreateComp={canManage ? CreateButton : undefined}
				isError={isError}
				isLoading={isLoading}
			/>

			<PaymentFormModal
				isOpen={canManage && (isCreating || !!recordInvoiceId)}
				invoiceId={recordInvoiceId}
				onClose={closeForm}
				onRecorded={setReceiptId}
			/>
			<PaymentReceiptDialog paymentId={receiptId} onClose={() => setReceiptId(null)} />
			<PaymentVoidDialog payment={voiding} onClose={() => setVoiding(null)} />
		</>
	);
}
