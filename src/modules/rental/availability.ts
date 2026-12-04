import dayjs from '@/libs/dayjs';

/**
 * Date arithmetic and stock availability, shared by the server and the UI.
 *
 * A rental occupies its start date up to, but not including, its end (return) date,
 * so a unit due back on a day can go out again that same day.
 */

export const addDays = (date: string, days: number) => dayjs.utc(date).add(days, 'day').format('YYYY-MM-DD');

export const daysBetween = (from: string, to: string) => dayjs.utc(to).diff(dayjs.utc(from), 'day');

export type TStay = { start_date: string; end_date: string; quantity: number; status: string };

/** An overdue unit has not come back, so it stays occupied through today */
const occupiedUntil = (stay: TStay, today: string) =>
	stay.status === 'active' && stay.end_date < today ? addDays(today, 1) : stay.end_date;

/** Number of items taken on one day by the given (not yet returned or cancelled) rentals */
export const bookedOn = (stays: TStay[], date: string, today: string) =>
	stays.reduce((sum, stay) => (stay.start_date <= date && date < occupiedUntil(stay, today) ? sum + stay.quantity : sum), 0);

/** The busiest day in `from`..`to` (`to` excluded) */
export function peakBooked(stays: TStay[], from: string, to: string, today: string): number {
	// The count only rises on a day some rental starts, so those are the only days to check
	const days = [from, ...stays.map((stay) => stay.start_date).filter((day) => day > from && day < to)];

	return Math.max(...days.map((day) => bookedOn(stays, day, today)));
}
