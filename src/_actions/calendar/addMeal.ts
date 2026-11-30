'use server';

import { z } from 'zod';

import { plannerCache } from '@/_actions/_utils/caches';
import { defineMutation } from '@/_actions/_utils/defineMutation';
import type { DishInterface, MealInterface } from '@/_models/calendar';
import { newId } from '@/_models/database/newId';

import { zAddMealInput } from './mealInput';

import { appendMeal } from './_utils/appendMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';

export const addMeal = defineMutation({
	schema: zAddMealInput,
	access: { planner: (input) => input.plannerId, level: 'write' },
	invalidates: (input) => [
		plannerCache.calendar(input.plannerId),
		plannerCache.saved(input.plannerId),
	],
	handler: async ({ plannerId, date, mealName, description, dishes }) => {
		/**
		 * The driver stores an undefined field as null, so an empty optional field
		 * gets no key at all.
		 */
		const mealDishes = dishes.map((dish): DishInterface => {
			let source: DishInterface['source'];
			if (dish.source?.kind === 'saved') {
				source = dish.source.savedId;
			} else if (dish.source?.kind === 'reference') {
				const { text } = dish.source;
				source = z.url().safeParse(text).success
					? { url: text }
					: { ref: text };
			}
			return {
				_id: newId(),
				name: dish.name,
				...(source ? { source } : {}),
				...(dish.note !== undefined && { note: dish.note }),
			};
		});

		const meal: MealInterface = {
			_id: newId(),
			name: mealName,
			...(description ? { description } : {}),
			dishes: mealDishes,
		};

		if (!(await appendMeal(plannerId, date, meal)))
			return { ok: false, error: 'Planner not found' };
		await markSavedItemsUsed(plannerId, mealDishes);

		return { ok: true, data: undefined };
	},
});
