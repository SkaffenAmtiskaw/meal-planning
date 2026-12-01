'use server';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import { planners } from '@/_models/database/planners';
import type { ActionResult } from '@/_utils/actionResult';

import { zUpdateMealInput } from './zUpdateMealInput';

import { ensureDay } from './_utils/ensureDay';
import { findMeal } from './_utils/findMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { toStoredMeal } from './_utils/toStoredMeal';
import { writeMealMove } from './_utils/writeMealMove';

export const updateMeal = defineMutation({
	schema: zUpdateMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [
		plannerCache.calendar(input.plannerId),
		plannerCache.saved(input.plannerId),
	],
	handler: async ({
		plannerId,
		mealId,
		...input
	}): Promise<ActionResult<undefined>> => {
		const found = await findMeal(plannerId, mealId);
		if (!found) return { ok: false, error: 'Meal not found' };
		const meal = toStoredMeal(input, found.meal);

		let written: boolean;
		if (input.date === found.day.date) {
			const result = await planners.updateOne(
				// Names the meal as it was read, so a meal changed, moved or removed since matches nothing.
				{
					_id: plannerId,
					calendar: {
						$elemMatch: { date: found.day.date, meals: found.meal },
					},
				},
				{ $set: { 'calendar.$[day].meals.$[meal]': meal } },
				{
					arrayFilters: [
						{ 'day.date': found.day.date },
						{ 'meal._id': mealId },
					],
				},
			);
			written = result.matchedCount > 0;
		} else {
			if (!(await ensureDay(plannerId, input.date)))
				return { ok: false, error: 'Planner not found' };
			written = await writeMealMove(plannerId, found, meal, input.date);
		}
		if (!written) return { ok: false, error: 'Meal not found' };

		await markSavedItemsUsed(plannerId, meal.dishes);
		return { ok: true, data: undefined };
	},
});
