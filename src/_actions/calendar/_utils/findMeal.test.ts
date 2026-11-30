import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { findMeal } from './findMeal';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);

const plannerId = '507f1f77bcf86cd799439011';

const meal = (id: string) => ({ _id: id, name: id, dishes: [] });
const dinner = meal('dinner');

const thursday = {
	date: '2026-09-24',
	meals: [meal('breakfast'), dinner, meal('dessert')],
};
const friday = { date: '2026-09-25', meals: [meal('lunch')] };
const planner = { _id: plannerId, calendar: [friday, thursday] };

describe('findMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(planners.findOne).mockResolvedValue(planner as never);
	});

	it('reads the planner that holds the meal', async () => {
		await findMeal(plannerId, 'dinner');

		expect(planners.findOne).toHaveBeenCalledWith({
			_id: plannerId,
			'calendar.meals._id': 'dinner',
		});
	});

	it('gives the day holding the meal, its place on that day and the meal', async () => {
		expect(await findMeal(plannerId, 'dinner')).toEqual({
			day: thursday,
			index: 1,
			meal: dinner,
		});
	});

	it('gives nothing when no planner holds the meal', async () => {
		vi.mocked(planners.findOne).mockResolvedValueOnce(null as never);

		expect(await findMeal(plannerId, 'dinner')).toBeUndefined();
	});
});
