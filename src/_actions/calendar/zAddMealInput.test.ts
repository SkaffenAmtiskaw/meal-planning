import { describe, expect, test } from 'vitest';

import { zAddMealInput } from './zAddMealInput';

const meal = { date: '2026-11-27', mealName: 'Taco Night', dishes: [] };

describe('zAddMealInput', () => {
	test('accepts a meal with the planner it goes in', () => {
		expect(
			zAddMealInput.safeParse({ ...meal, plannerId: 'planner-1' }).success,
		).toBe(true);
	});

	test('rejects a meal with no planner', () => {
		expect(zAddMealInput.safeParse(meal).success).toBe(false);
	});
});
