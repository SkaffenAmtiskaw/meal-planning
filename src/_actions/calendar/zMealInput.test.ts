import { describe, expect, test } from 'vitest';

import { zMealInput } from './zMealInput';

const meal = {
	date: '2026-11-27',
	mealName: 'Taco Night',
	dishes: [{ name: 'Rice' }],
};

describe('zMealInput', () => {
	test('accepts a meal with a date, a name and dishes', () => {
		expect(zMealInput.safeParse(meal).success).toBe(true);
	});

	test('rejects an empty description, which is left out instead', () => {
		expect(zMealInput.safeParse({ ...meal, description: '' }).success).toBe(
			false,
		);
	});

	test('rejects a meal with no name, saying the name is required', () => {
		const result = zMealInput.safeParse({ ...meal, mealName: '' });

		expect(result.error?.issues[0].message).toBe('Meal name is required');
	});

	test('rejects a dish the dish schema rejects', () => {
		expect(
			zMealInput.safeParse({ ...meal, dishes: [{ name: '' }] }).success,
		).toBe(false);
	});
});
