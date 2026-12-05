import type { CalendarMeal } from '#calendar/_components/Calendar';
import { byId } from '@/_utils/byId';

import type { MealNeighbours } from './types';

// Read from the day's stored order, which is the order a reorder swaps in.
export const getMealNeighbours = (
	meals: CalendarMeal[],
	mealId: string,
): MealNeighbours => {
	const index = meals.findIndex(byId(mealId));
	return { before: meals[index - 1], after: meals[index + 1] };
};
