import 'server-only';

import type { FoundMeal } from './types';

/**
 * Matches the planner only while the meal's day still holds exactly the meals
 * read, in that order, so a write that depends on the whole day matches
 * nothing once any meal on it was added, moved, removed or changed.
 */
export const dayAsRead = (plannerId: string, found: FoundMeal) => ({
	_id: plannerId,
	calendar: { $elemMatch: { date: found.day.date, meals: found.day.meals } },
});
