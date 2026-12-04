import { StatusBadge, type StatusBadgeProps } from '@/components/ui/status-badge';
import { APPOINTMENT_STATUS_LABELS, type TAppointmentStatus } from '@/modules/appointment/contracts';

const VARIANTS: Record<TAppointmentStatus, StatusBadgeProps['variant']> = {
	pending: 'pending',
	confirmed: 'processing',
	completed: 'completed',
	cancelled: 'cancelled',
	no_show: 'failed',
};

export function AppointmentStatus({ status }: { status: TAppointmentStatus }) {
	return <StatusBadge variant={VARIANTS[status]}>{APPOINTMENT_STATUS_LABELS[status]}</StatusBadge>;
}
