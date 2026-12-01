import 'server-only';

import { z } from 'zod';

import type { MealInput } from '@/_actions/calendar/types';
import type { DishInterface, MealInterface } from '@/_models/calendar';
import { newId } from '@/_models/database/newId';

type DishInput = MealInput['dishes'][number];

const toSource = ({ source }: DishInput): DishInterface['source'] => {
	if (source?.kind === 'saved') return source.savedId;
	if (source?.kind === 'reference')
		return z.url().safeParse(source.text).success
			? { url: source.text }
			: { ref: source.text };
	return undefined;
};

/**
 * The one place a meal form's input becomes a stored meal. Saving over an
 * existing meal keeps its id, and keeps a dish's id only if that meal already
 * has a dish with it, so a form can't bring in an id from anywhere else. The
 * driver stores an undefined field as null, so an empty optional field gets no
 * key at all.
 */
export const toStoredMeal = (
	{ mealName, description, dishes }: MealInput,
	existing?: MealInterface,
): MealInterface => {
	const keptIds = new Set(existing?.dishes.map(({ _id }) => _id));

	const storedDishes = dishes.map((dish): DishInterface => {
		const source = toSource(dish);
		return {
			_id: dish._id && keptIds.has(dish._id) ? dish._id : newId(),
			name: dish.name,
			...(source ? { source } : {}),
			...(dish.note !== undefined && { note: dish.note }),
		};
	});

	return {
		_id: existing?._id ?? newId(),
		name: mealName,
		...(description ? { description } : {}),
		dishes: storedDishes,
	};
};
