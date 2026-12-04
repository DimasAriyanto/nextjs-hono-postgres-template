'use client';

import { Wallet } from 'lucide-react';
import { StatCard } from '@/components/stat-card';
import { formatCurrency } from '@/libs/currency';
import { usePaymentSummary } from '@/modules/payment/ui/hooks/use-payment';

export function ReceivedThisMonthWidget() {
	const { data, isLoading, isError } = usePaymentSummary();
	const summary = data?.data;
	const count = summary?.received.count ?? 0;

	return (
		<StatCard
			icon={Wallet}
			label="Received This Month"
			value={summary ? formatCurrency(summary.received.amount, { currency: summary.currency }) : '-'}
			hint={isError ? 'Failed to load' : summary && `${count} ${count === 1 ? 'payment' : 'payments'}`}
			href="/gundala-admin/d/payment"
			isLoading={isLoading}
		/>
	);
}
