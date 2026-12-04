'use client';

import { useMealDayMarks } from '#calendar/_hooks/useCalendarMeals';
import type { DatePickerPanelProps } from '@/_components';
import { useToday } from '@/_hooks';

import { mealDateShortcuts } from './_utils/mealDateShortcuts';

type MealDatePickerProps = { title: string } & Required<
	Pick<
		DatePickerPanelProps,
		'value' | 'markedDates' | 'markedDateLabel' | 'shortcuts' | 'hint'
	>
>;

/**
 * The props a date picker spreads to move or copy a meal: its title, which
 * names it, the meal's date selected, shortcut cards from that date, dots on
 * days with meals, and the hint that a meal joins any already there.
 */
export function useMealDatePickerProps(
	// What a pick does, such as "Move to".
	title: string,
	// The meal's ISO date.
	mealDate: string,
): MealDatePickerProps {
	// The page can draw before the viewer's day is known, so the cards wait for it.
	const { today } = useToday();

	return {
		title,
		value: mealDate,
		...useMealDayMarks(),
		shortcuts: today ? mealDateShortcuts(mealDate, today) : [],
		hint: 'Dots mark days that already have meals. This one will be added alongside them.',
	};
}
