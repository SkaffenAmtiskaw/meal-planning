'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import { planners } from '@/_models/database/planners';

import { zDishNoteInput } from './dishNoteInput';

const zUpdateDishNoteInput = z.object({
	plannerId: z.string(),
	mealId: z.string(),
	dishId: z.string(),
	note: zDishNoteInput,
});

const NOTE_PATH = 'calendar.$[day].meals.$[meal].dishes.$[dish].note';

export const updateDishNote = defineMutation({
	schema: zUpdateDishNoteInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [plannerCache.calendar(input.plannerId)],
	handler: async ({ plannerId, mealId, dishId, note }) => {
		const result = await planners.updateOne(
			// Names the dish itself, so a meal or dish that's gone matches nothing.
			{
				_id: plannerId,
				calendar: {
					$elemMatch: {
						meals: { $elemMatch: { _id: mealId, 'dishes._id': dishId } },
					},
				},
			},
			note === undefined
				? { $unset: { [NOTE_PATH]: '' } }
				: { $set: { [NOTE_PATH]: note } },
			{
				arrayFilters: [
					{ 'day.meals._id': mealId },
					{ 'meal._id': mealId },
					{ 'dish._id': dishId },
				],
			},
		);

		if (result.matchedCount === 0)
			return { ok: false, error: 'Dish not found' };

		return { ok: true, data: undefined };
	},
});
