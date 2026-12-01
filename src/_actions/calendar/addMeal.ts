'use server';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';

import { zAddMealInput } from './zAddMealInput';

import { appendMeal } from './_utils/appendMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { toStoredMeal } from './_utils/toStoredMeal';

export const addMeal = defineMutation({
	schema: zAddMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [
		plannerCache.calendar(input.plannerId),
		plannerCache.saved(input.plannerId),
	],
	handler: async ({ plannerId, ...input }) => {
		const meal = toStoredMeal(input);

		if (!(await appendMeal(plannerId, input.date, meal)))
			return { ok: false, error: 'Planner not found' };
		await markSavedItemsUsed(plannerId, meal.dishes);

		return { ok: true, data: undefined };
	},
});
