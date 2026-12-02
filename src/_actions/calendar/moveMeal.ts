'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import type { ActionResult } from '@/_utils/actionResult';

import { ensureDay } from './_utils/ensureDay';
import { findMeal } from './_utils/findMeal';
import { writeMealMove } from './_utils/writeMealMove';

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
		const moved = { fromDate: found.day.date, fromIndex: found.index };

		if (found.day.date === toDate) return { ok: true, data: moved };
		if (!(await ensureDay(plannerId, toDate)))
			return { ok: false, error: 'Planner not found' };

		if (!(await writeMealMove(plannerId, found, found.meal, toDate, index)))
			return { ok: false, error: 'Meal not found' };

		return { ok: true, data: moved };
	},
});
