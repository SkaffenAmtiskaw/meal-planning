import { describe, expect, it } from 'vitest';

import { dayAsRead } from './dayAsRead';

describe('dayAsRead', () => {
	it("matches the planner while the meal's day holds exactly the meals read", () => {
		const lunch = { _id: 'lunch', name: 'Lunch', dishes: [] };
		const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
		const found = {
			day: { date: '2026-09-24', meals: [lunch, dinner] },
			index: 1,
			meal: dinner,
		};

		expect(dayAsRead('planner-1', found)).toEqual({
			_id: 'planner-1',
			calendar: { $elemMatch: { date: '2026-09-24', meals: [lunch, dinner] } },
		});
	});
});
