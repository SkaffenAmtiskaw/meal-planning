import { DateTime } from 'luxon';

import type { DateShortcut } from '@/_components';

/**
 * The shortcut cards for moving or copying a meal, worked out from its date:
 * Tomorrow and Next week for a meal today, otherwise Next day and Week later.
 * A card that lands before today is left out.
 */
export function mealDateShortcuts(
	mealDate: string,
	today: DateTime,
): DateShortcut[] {
	const meal = DateTime.fromISO(mealDate);
	// Compared as ISO dates, so the viewer's time zone can't shift a card across midnight.
	const todayIso = today.toISODate() as string;
	const isToday = mealDate === todayIso;

	return [
		{ label: isToday ? 'Tomorrow' : 'Next day', date: meal.plus({ days: 1 }) },
		{
			label: isToday ? 'Next week' : 'Week later',
			date: meal.plus({ weeks: 1 }),
		},
	]
		.map(({ label, date }) => ({ label, date: date.toISODate() as string }))
		.filter(({ date }) => date >= todayIso);
}
