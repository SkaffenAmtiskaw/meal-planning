'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import { zMealInterface } from '@/_models/calendar';
import type { ActionResult } from '@/_utils/actionResult';

import { ensureDay } from './_utils/ensureDay';
import { writeMealRestore } from './_utils/writeMealRestore';

// The meal as `deleteMeal` returned it, with its day and its place among that day's meals.
const zRestoreMealInput = z.object({
	plannerId: z.string(),
	date: z.iso.date(),
	index: z.number().int().nonnegative(),
	meal: zMealInterface,
});

export const restoreMeal = defineMutation({
	schema: zRestoreMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	// Restoring leaves saved recipes' last-used dates alone, so only the calendar changes.
	invalidates: (input) => [plannerCache.calendar(input.plannerId)],
	handler: async ({ plannerId, date, index, meal }): Promise<ActionResult> => {
		if (!(await ensureDay(plannerId, date)))
			return { ok: false, error: 'Planner not found' };

		// A meal already back, from a restore whose answer was lost, counts as restored.
		await writeMealRestore(plannerId, date, index, meal);
		return { ok: true, data: undefined };
	},
});
