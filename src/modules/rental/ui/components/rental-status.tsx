import { StatusBadge, type StatusBadgeProps } from '@/components/ui/status-badge';
import { RENTAL_STATUS_LABELS, type TRental, type TRentalStatus } from '@/modules/rental/contracts';

const VARIANTS: Record<TRentalStatus, StatusBadgeProps['variant']> = {
	pending: 'pending',
	confirmed: 'processing',
	active: 'partially_paid',
	returned: 'completed',
	cancelled: 'cancelled',
};

/** "Overdue" is derived from the return date rather than stored */
export function RentalStatus({ rental }: { rental: Pick<TRental, 'status' | 'late_days'> }) {
	if (rental.status === 'active' && rental.late_days > 0) return <StatusBadge status="overdue" />;

	return <StatusBadge variant={VARIANTS[rental.status]}>{RENTAL_STATUS_LABELS[rental.status]}</StatusBadge>;
}
