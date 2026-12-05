import { describe, expect, it, vi } from 'vitest';

import { makeDishValues, makeMealValues } from '#builders/dish';

import { zMealValues } from './zMealValues';

vi.mock('./isNamelessDish', () => ({
	isNamelessDish: vi.fn(({ name }: { name: string }) => name.trim() === ''),
}));

describe('zMealValues', () => {
	const meal = (names: string[]) =>
		makeMealValues({
			date: '2026-11-26',
			mealName: 'Dinner',
			dishes: names.map((name, index) =>
				makeDishValues({ key: `dish-${index}`, name, note: 'x' }),
			),
		});

	it('passes a meal whose dishes all have names', () => {
		expect(zMealValues.safeParse(meal(['Curry', 'Rice'])).success).toBe(true);
	});

	it("puts each nameless dish's error on its own name", () => {
		const result = zMealValues.safeParse(meal(['Curry', '', 'Rice', ' ']));

		expect(
			result.error?.issues.map(({ path, message }) => ({ path, message })),
		).toEqual([
			{ path: ['dishes', 1, 'name'], message: 'Name this dish, or delete it.' },
			{ path: ['dishes', 3, 'name'], message: 'Name this dish, or delete it.' },
		]);
	});
});
