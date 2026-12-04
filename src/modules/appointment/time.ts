import { WEEKDAYS, type TBusinessHour } from '@/contracts';

// Times are wall-clock "HH:mm" strings in the business' own timezone, so they compare as text

export function addMinutes(time: string, minutes: number): string {
	const total = toMinutes(time) + minutes;

	return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function toMinutes(time: string): number {
	const [hours, minutes] = time.split(':').map(Number);

	return hours * 60 + minutes;
}

/** Opening time of a YYYY-MM-DD date; `null` when closed. A day without a row counts as closed */
export function openingOn(hours: TBusinessHour[], date: string): { open: string; close: string } | null {
	// getUTCDay() starts on Sunday, WEEKDAYS on Monday
	const day = WEEKDAYS[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7];
	const row = hours.find((candidate) => candidate.day === day);

	return row && !row.is_closed && row.open_time && row.close_time ? { open: row.open_time, close: row.close_time } : null;
}
