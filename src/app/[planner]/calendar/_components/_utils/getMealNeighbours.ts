import type { CalendarMeal } from '#calendar/_components/Calendar';
import { byId } from '@/_utils/byId';

import type { MealNeighbours } from './types';

// The meals on either side of a meal in its day's stored order. The first meal has none before it, and the last none after.
export const getMealNeighbours = (
	meals: CalendarMeal[],
	mealId: string,
): MealNeighbours => {
	const index = meals.findIndex(byId(mealId));
	return { before: meals[index - 1], after: meals[index + 1] };
};
