import { CalendarClock } from 'lucide-react';
import type { TModuleMenuItem } from '@/types/module';

const menu: TModuleMenuItem[] = [
	{ group: 'Booking', title: 'Appointment', url: '/gundala-admin/d/appointment', icon: CalendarClock, permission: 'menu.appointment.view' },
];

export default menu;
