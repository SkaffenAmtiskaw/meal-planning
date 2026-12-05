'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import type { ActionResult } from '@/_utils/actionResult';

import { zReorderDirection } from './zReorderDirection';

import { findMeal } from './_utils/findMeal';
import { writeMealSwap } from './_utils/writeMealSwap';

const zReorderMealInput = z.object({
	plannerId: z.string(),
	mealId: z.string(),
	/**
	 * A direction rather than a place, so the neighbour is read from what's
	 * stored, and a meal moves only one place even from a menu drawn before
	 * the day changed.
	 */
	direction: zReorderDirection,
});

type ReorderedMeal = {
	/**
	 * The meal it traded places with, as stored when the save ran, which can
	 * differ from the neighbour a menu drawn earlier showed.
	 */
	passedName: string;
};

export const reorderMeal = defineMutation({
	schema: zReorderMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [plannerCache.calendar(input.plannerId)],
	handler: async ({
		plannerId,
		mealId,
		direction,
	}): Promise<ActionResult<ReorderedMeal>> => {
		const found = await findMeal(plannerId, mealId);
		if (!found) return { ok: false, error: 'Meal not found' };

		const neighbourIndex =
			direction === 'up' ? found.index - 1 : found.index + 1;
		const neighbour = found.day.meals[neighbourIndex];
		if (!neighbour) return { ok: false, error: 'Meal cannot move' };

		if (!(await writeMealSwap(plannerId, found, neighbourIndex)))
			return { ok: false, error: 'Day changed' };

		return { ok: true, data: { passedName: neighbour.name } };
	},
});
