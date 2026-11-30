'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import { planners } from '@/_models/database/planners';
import type { ActionResult } from '@/_utils/actionResult';

import type { MovedMeal } from './types';

import { ensureDay } from './_utils/ensureDay';

const zMoveMealInput = z.object({
	plannerId: z.string(),
	mealId: z.string(),
	toDate: z.iso.date(),
	// Where the meal goes among the day's meals. Left out, it goes at the end.
	index: z.number().int().nonnegative().optional(),
});

export const moveMeal = defineMutation({
	schema: zMoveMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [plannerCache.calendar(input.plannerId)],
	handler: async ({
		plannerId,
		mealId,
		toDate,
		index,
	}): Promise<ActionResult<MovedMeal>> => {
		const planner = await planners.findOne({
			_id: plannerId,
			'calendar.meals._id': mealId,
		});
		const from = planner?.calendar.find((day) =>
			day.meals.some((meal) => meal._id === mealId),
		);
		if (!from) return { ok: false, error: 'Meal not found' };
		const fromIndex = from.meals.findIndex((meal) => meal._id === mealId);
		const moved = { fromDate: from.date, fromIndex };

		if (from.date === toDate) return { ok: true, data: moved };
		if (!(await ensureDay(plannerId, toDate)))
			return { ok: false, error: 'Planner not found' };

		// One write takes the meal off its day and puts it on the new one, so a move can't half-finish.
		const result = await planners.updateOne(
			// Names the meal as it was read, on that day, so a meal moved, removed or changed since matches nothing.
			{
				_id: plannerId,
				calendar: {
					$elemMatch: { date: from.date, meals: from.meals[fromIndex] },
				},
			},
			{
				$pull: { 'calendar.$[from].meals': { _id: mealId } },
				$push: {
					'calendar.$[to].meals': {
						$each: [from.meals[fromIndex]],
						...(index !== undefined && { $position: index }),
					},
				},
			},
			{ arrayFilters: [{ 'from.date': from.date }, { 'to.date': toDate }] },
		);
		if (result.matchedCount === 0)
			return { ok: false, error: 'Meal not found' };

		return { ok: true, data: moved };
	},
});
