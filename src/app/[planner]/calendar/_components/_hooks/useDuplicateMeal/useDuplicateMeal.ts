'use client';

import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { duplicateMeal } from '@/_actions/calendar';
import { useAsyncStatus, useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// The button that starts the copy, and what sends focus back to it or to the meal when × closes the red bar, or the copy's bar replaces one whose button was pressed.
	focusReturn: MealFocusReturn;
};

/**
 * Copies a meal to a day and puts the outcome on the bar: "Copied to …", or a
 * red bar if the copy fails. The red bar has no Try again, because a retried
 * copy could make two copies.
 */
export const useDuplicateMeal = ({ plannerId, meal, focusReturn }: Options) => {
	const copy = useAsyncStatus();
	const { show } = useSnackbar();
	const keepPlace = useKeepPlace();
	// The original stays where it was, so focus goes back to it.
	const backToOriginal = () =>
		focusReturn.returnFocus({ date: meal.date, fallbackDate: meal.date });

	const duplicateTo = async (toDate: string) => {
		const result = await copy.run(
			() => duplicateMeal({ plannerId, mealId: meal.id, toDate }),
			() =>
				show({
					message: `Copied to ${formatDate(toDate, 'shortWeekdayMonthDay')}`,
					origin: focusReturn.buttonRef,
					returnFocus: backToOriginal,
				}),
		);
		if (!result?.ok) {
			show({
				message: "Couldn't copy this meal. Try again.",
				tone: 'failure',
				origin: focusReturn.buttonRef,
				onClose: keepPlace(meal.date, backToOriginal),
			});
		}
	};

	return { duplicateTo, duplicating: copy.status === 'loading' };
};
