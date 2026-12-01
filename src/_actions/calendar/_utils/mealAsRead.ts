import 'server-only';

import type { FoundMeal } from './types';

/**
 * Matches the planner only while its meal is still as it was read, on that
 * day, so a write over a meal moved, removed or changed since matches nothing.
 */
export const mealAsRead = (plannerId: string, found: FoundMeal) => ({
	_id: plannerId,
	calendar: { $elemMatch: { date: found.day.date, meals: found.meal } },
});
