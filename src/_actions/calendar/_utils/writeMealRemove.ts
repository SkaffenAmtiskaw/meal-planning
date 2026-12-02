import 'server-only';

import { planners } from '@/_models/database/planners';

import type { FoundMeal } from './types';

/**
 * Takes a meal off the day it was found on. Resolves to false if the meal had
 * left that day since it was read.
 */
export const writeMealRemove = async (
	plannerId: string,
	found: FoundMeal,
): Promise<boolean> => {
	const result = await planners.updateOne(
		{
			_id: plannerId,
			calendar: {
				$elemMatch: { date: found.day.date, 'meals._id': found.meal._id },
			},
		},
		{ $pull: { 'calendar.$.meals': { _id: found.meal._id } } },
	);
	return result.matchedCount > 0;
};
