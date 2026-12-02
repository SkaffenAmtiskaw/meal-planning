import { describe, expect, it } from 'vitest';

import { zRequiredMealFields } from './zRequiredMealFields';

describe('zRequiredMealFields', () => {
	it('passes with a date and a meal name', () => {
		expect(
			zRequiredMealFields.safeParse({ date: '2026-11-26', mealName: 'Dinner' })
				.success,
		).toBe(true);
	});

	it.each([
		{ missing: 'the date', date: '', mealName: 'Dinner' },
		{ missing: 'the meal name', date: '2026-11-26', mealName: '' },
		{
			missing: 'a meal name of only spaces',
			date: '2026-11-26',
			mealName: '  ',
		},
	])('fails without $missing', ({ date, mealName }) => {
		expect(zRequiredMealFields.safeParse({ date, mealName }).success).toBe(
			false,
		);
	});
});
