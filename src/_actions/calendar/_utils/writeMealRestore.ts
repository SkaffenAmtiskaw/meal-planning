import 'server-only';

import type { MealInterface } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';

/**
 * Puts a stored meal back on its day at a position, with its own ids. A
 * position past the end puts it at the end. Writes nothing if any meal in the
 * planner already has the meal's id, so putting it back twice leaves one copy.
 * The day must exist already.
 */
export const writeMealRestore = async (
	plannerId: string,
	date: string,
	position: number,
	meal: MealInterface,
): Promise<void> => {
	await planners.updateOne(
		{ _id: plannerId, 'calendar.meals._id': { $ne: meal._id } },
		{
			$push: {
				'calendar.$[day].meals': { $each: [meal], $position: position },
			},
		},
		{ arrayFilters: [{ 'day.date': date }] },
	);
};
