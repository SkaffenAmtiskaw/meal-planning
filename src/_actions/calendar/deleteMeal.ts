'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import type { MealInterface } from '@/_models/calendar';
import type { ActionResult } from '@/_utils/actionResult';

import { findMeal } from './_utils/findMeal';
import { writeMealRemove } from './_utils/writeMealRemove';

// The meal as it was stored, with its day and its place among that day's meals, so an Undo can put it back.
type DeletedMeal = { date: string; index: number; meal: MealInterface };

const zDeleteMealInput = z.object({
	plannerId: z.string(),
	mealId: z.string(),
});

export const deleteMeal = defineMutation({
	schema: zDeleteMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	// Deleting leaves saved recipes' last-used dates alone, so only the calendar changes.
	invalidates: (input) => [plannerCache.calendar(input.plannerId)],
	handler: async ({
		plannerId,
		mealId,
	}): Promise<ActionResult<DeletedMeal>> => {
		const found = await findMeal(plannerId, mealId);
		if (!found) return { ok: false, error: 'Meal not found' };

		if (!(await writeMealRemove(plannerId, found)))
			return { ok: false, error: 'Meal not found' };

		return {
			ok: true,
			data: { date: found.day.date, index: found.index, meal: found.meal },
		};
	},
});
