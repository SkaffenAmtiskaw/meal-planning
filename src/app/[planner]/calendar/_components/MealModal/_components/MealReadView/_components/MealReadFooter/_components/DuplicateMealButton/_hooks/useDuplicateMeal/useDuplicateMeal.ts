'use client';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import type { MealFocusRequest } from '#calendar/_hooks/useCalendarFocus';
import { duplicateMeal } from '@/_actions/calendar';
import { useAsyncStatus, useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Sends focus to the meal, on the day given, when the bar goes away.
	returnFocus: (days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>) => void;
};

/**
 * Copies a meal to a day and puts the outcome on the bar: "Copied to …", or a
 * red bar if the copy fails. The red bar has no Try again, because a retried
 * copy could make two copies.
 */
export const useDuplicateMeal = ({ plannerId, meal, returnFocus }: Options) => {
	const copy = useAsyncStatus();
	const { show } = useSnackbar();
	// The original stays where it was, so focus goes back to it.
	const backToOriginal = () =>
		returnFocus({ date: meal.date, fallbackDate: meal.date });

	const duplicateTo = async (toDate: string) => {
		const result = await copy.run(
			() => duplicateMeal({ plannerId, mealId: meal.id, toDate }),
			() =>
				show({
					message: `Copied to ${formatDate(toDate, 'shortWeekdayMonthDay')}`,
					returnFocus: backToOriginal,
				}),
		);
		if (!result?.ok) {
			show({
				message: "Couldn't copy this meal. Try again.",
				tone: 'failure',
				returnFocus: backToOriginal,
			});
		}
	};

	return { duplicateTo, duplicating: copy.status === 'loading' };
};
