import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { appendMeal } from './appendMeal';
import { ensureDay } from './ensureDay';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock('./ensureDay', () => ({
	ensureDay: vi.fn(async () => true),
}));

const plannerId = '507f1f77bcf86cd799439011';
const date = '2026-09-25';
const meal = { _id: 'dinner', name: 'Dinner', dishes: [] };

describe('appendMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(ensureDay).mockResolvedValue(true);
	});

	it('makes sure the day exists, then pushes the meal onto its end', async () => {
		const result = await appendMeal(plannerId, date, meal);

		expect(ensureDay).toHaveBeenCalledWith(plannerId, date);
		expect(planners.updateOne).toHaveBeenCalledWith(
			{ _id: plannerId, 'calendar.date': date },
			{ $push: { 'calendar.$.meals': meal } },
		);
		expect(vi.mocked(ensureDay).mock.invocationCallOrder[0]).toBeLessThan(
			vi.mocked(planners.updateOne).mock.invocationCallOrder[0],
		);
		expect(result).toBe(true);
	});

	it('resolves to false and writes nothing when the day cannot be made, because there is no such planner', async () => {
		vi.mocked(ensureDay).mockResolvedValueOnce(false);

		const result = await appendMeal(plannerId, date, meal);

		expect(planners.updateOne).not.toHaveBeenCalled();
		expect(result).toBe(false);
	});
});
