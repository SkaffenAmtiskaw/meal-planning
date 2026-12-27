import { DateTime } from 'luxon';

// A month view day cell's accessible name, like "November 11, 1 meals", on desktop and phone.
export const monthCellName = (date: DateTime, meals: number) =>
	`${date.toFormat('MMMM d', { locale: 'en-US' })}, ${meals} meals`;

// A week view day column's accessible name, like "Wed 11/11, 1 meals".
export const weekCellName = (date: DateTime, meals: number) =>
	`${date.toFormat('ccc', { locale: 'en-US' })} ${date.month}/${date.day}, ${meals} meals`;

// A day's full date with no year, like "Friday, December 4".
export const dayFullName = (date: DateTime) =>
	date.toFormat('EEEE, MMMM d', { locale: 'en-US' });

// The date in the meal modal, like "Friday, December 4", or "Friday, January 8, 2027" for a day in another year than today's.
export const mealModalDate = (date: DateTime) =>
	date.hasSame(DateTime.now(), 'year')
		? dayFullName(date)
		: date.toFormat('EEEE, MMMM d, yyyy', { locale: 'en-US' });

// A short date, like "Fri, Sep 25", which the bar's messages, the shortcut cards and the Date field use.
export const shortDateLabel = (date: DateTime) =>
	date.toFormat('ccc, MMM d', { locale: 'en-US' });

// A date picker day's date, like "25 September 2026", which starts the day's accessible name.
export const pickerDayName = (date: DateTime) =>
	date.toFormat('d MMMM yyyy', { locale: 'en-US' });

// The header's label in month view, like "November 2026".
export const monthLabel = (date: DateTime) =>
	date.toFormat('MMMM yyyy', { locale: 'en-US' });
