'use client';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { duplicateMeal } from '@/_actions/calendar';
import { useAsyncStatus, useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Where focus goes when the bar goes away.
	returnFocus: () => void;
};

/**
 * Copies a meal to a day and puts the outcome on the bar: "Copied to …", or a
 * red bar if the copy fails. The red bar has no Try again, because a retried
 * copy could make two copies.
 */
export const useDuplicateMeal = ({ plannerId, meal, returnFocus }: Options) => {
	const copy = useAsyncStatus();
	const { show } = useSnackbar();

	const duplicateTo = async (toDate: string) => {
		const result = await copy.run(
			() => duplicateMeal({ plannerId, mealId: meal.id, toDate }),
			() =>
				show({
					message: `Copied to ${formatDate(toDate, 'shortWeekdayMonthDay')}`,
					returnFocus,
				}),
		);
		if (!result?.ok) {
			show({
				message: "Couldn't copy this meal. Try again.",
				tone: 'failure',
				returnFocus,
			});
		}
	};

	return { duplicateTo, duplicating: copy.status === 'loading' };
};
