import 'server-only';

import { planners } from '@/_models/database/planners';

import { dayAsRead } from './dayAsRead';
import type { FoundMeal } from './types';

/**
 * Trades a meal's place with the meal at another place on its day. Resolves
 * to false if the day changed since it was read, because a swap written over
 * a changed day could bring back a deleted neighbour or copy a moved one.
 */
export const writeMealSwap = async (
	plannerId: string,
	found: FoundMeal,
	neighbourIndex: number,
): Promise<boolean> => {
	const result = await planners.updateOne(
		dayAsRead(plannerId, found),
		{
			$set: {
				[`calendar.$[day].meals.${found.index}`]:
					found.day.meals[neighbourIndex],
				[`calendar.$[day].meals.${neighbourIndex}`]: found.meal,
			},
		},
		{ arrayFilters: [{ 'day.date': found.day.date }] },
	);
	return result.matchedCount > 0;
};
