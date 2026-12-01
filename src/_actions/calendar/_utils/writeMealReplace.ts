import 'server-only';

import type { MealInterface } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';

import { mealAsRead } from './mealAsRead';
import type { FoundMeal } from './types';

/**
 * Writes a meal over itself on the day it's on. Resolves to false if the meal
 * was moved, removed or changed since it was read.
 */
export const writeMealReplace = async (
	plannerId: string,
	found: FoundMeal,
	mealToWrite: MealInterface,
): Promise<boolean> => {
	const result = await planners.updateOne(
		mealAsRead(plannerId, found),
		{ $set: { 'calendar.$[day].meals.$[meal]': mealToWrite } },
		{
			arrayFilters: [
				{ 'day.date': found.day.date },
				{ 'meal._id': found.meal._id },
			],
		},
	);
	return result.matchedCount > 0;
};
