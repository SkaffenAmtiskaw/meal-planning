'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import type { MealInterface } from '@/_models/calendar';
import { withNewId } from '@/_models/database/withNewId';
import type { ActionResult } from '@/_utils/actionResult';

import { appendMeal } from './_utils/appendMeal';
import { findMeal } from './_utils/findMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';

const zDuplicateMealInput = z.object({
	plannerId: z.string(),
	mealId: z.string(),
	toDate: z.iso.date(),
});

export const duplicateMeal = defineMutation({
	schema: zDuplicateMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [
		plannerCache.calendar(input.plannerId),
		plannerCache.saved(input.plannerId),
	],
	handler: async ({
		plannerId,
		mealId,
		toDate,
	}): Promise<ActionResult<undefined>> => {
		const found = await findMeal(plannerId, mealId);
		if (!found) return { ok: false, error: 'Meal not found' };

		const dishes = found.meal.dishes.map(withNewId);
		const copy: MealInterface = { ...withNewId(found.meal), dishes };
		if (!(await appendMeal(plannerId, toDate, copy)))
			return { ok: false, error: 'Planner not found' };
		await markSavedItemsUsed(plannerId, dishes);

		return { ok: true, data: undefined };
	},
});
