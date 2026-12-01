import 'server-only';

import { planners } from '@/_models/database/planners';
import { byId } from '@/_utils/byId';

import type { FoundMeal } from './types';

export const findMeal = async (
	plannerId: string,
	mealId: string,
): Promise<FoundMeal | undefined> => {
	const planner = await planners.findOne({
		_id: plannerId,
		'calendar.meals._id': mealId,
	});
	for (const day of planner?.calendar ?? []) {
		const index = day.meals.findIndex(byId(mealId));
		if (index !== -1) return { day, index, meal: day.meals[index] };
	}
	return undefined;
};
