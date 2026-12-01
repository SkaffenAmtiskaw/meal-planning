import 'server-only';

import type { MealInterface } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';

import type { FoundMeal } from './types';

/**
 * Takes a meal off its day and puts it on another in one write, so a move
 * can't leave the meal on both days or on neither. The meal written can differ
 * from the one read, as when an edit changes the date too. The new day must
 * exist already. Left without a position, the meal goes at the end. Resolves to
 * false if the meal was moved, removed or changed since it was read.
 */
export const writeMealMove = async (
	plannerId: string,
	found: FoundMeal,
	mealToWrite: MealInterface,
	toDate: string,
	position?: number,
): Promise<boolean> => {
	const result = await planners.updateOne(
		// Names the meal as it was read, on that day, so a meal moved, removed or changed since matches nothing.
		{
			_id: plannerId,
			calendar: { $elemMatch: { date: found.day.date, meals: found.meal } },
		},
		{
			$pull: { 'calendar.$[from].meals': { _id: found.meal._id } },
			$push: {
				'calendar.$[to].meals': {
					$each: [mealToWrite],
					...(position !== undefined && { $position: position }),
				},
			},
		},
		{ arrayFilters: [{ 'from.date': found.day.date }, { 'to.date': toDate }] },
	);
	return result.matchedCount > 0;
};
