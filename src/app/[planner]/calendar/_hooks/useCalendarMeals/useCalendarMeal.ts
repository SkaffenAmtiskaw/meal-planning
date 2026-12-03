import { useMemo } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { byId } from '@/_utils/byId';

import { useCalendarMeals } from './useCalendarMeals';

/**
 * One meal from the calendar's meals, by id, or null while there's no id or
 * the calendar doesn't have it. A modal that opens with a meal's id reads the
 * meal here, so after a save it shows the meal as it is now.
 */
export const useCalendarMeal = (
	mealId: string | undefined,
): CalendarMeal | null => {
	const meals = useCalendarMeals();
	return useMemo(
		() => (mealId === undefined ? null : (meals.find(byId(mealId)) ?? null)),
		[meals, mealId],
	);
};
