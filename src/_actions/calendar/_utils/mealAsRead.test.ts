import { describe, expect, it } from 'vitest';

import { mealAsRead } from './mealAsRead';

describe('mealAsRead', () => {
	it('matches the planner holding the meal as it was read, on its day', () => {
		const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
		const found = {
			day: { date: '2026-09-24', meals: [dinner] },
			index: 0,
			meal: dinner,
		};

		expect(mealAsRead('planner-1', found)).toEqual({
			_id: 'planner-1',
			calendar: { $elemMatch: { date: '2026-09-24', meals: dinner } },
		});
	});
});
