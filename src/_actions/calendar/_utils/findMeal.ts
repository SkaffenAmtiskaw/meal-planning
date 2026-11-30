import 'server-only';

import type { DayInterface, MealInterface } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';
import { byId } from '@/_utils/byId';

export const findMeal = async (
	plannerId: string,
	mealId: string,
): Promise<
	{ day: DayInterface; index: number; meal: MealInterface } | undefined
> => {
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
