'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import { planners } from '@/_models/database/planners';
import type { ActionResult } from '@/_utils/actionResult';

import { ensureDay } from './_utils/ensureDay';
import { findMeal } from './_utils/findMeal';

// Where a moved meal came from, so an Undo can put it back in the same place.
type MovedMeal = { fromDate: string; fromIndex: number };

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
		const found = await findMeal(plannerId, mealId);
		if (!found) return { ok: false, error: 'Meal not found' };
		const { day: from, index: fromIndex, meal } = found;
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
					$elemMatch: { date: from.date, meals: meal },
				},
			},
			{
				$pull: { 'calendar.$[from].meals': { _id: mealId } },
				$push: {
					'calendar.$[to].meals': {
						$each: [meal],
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
