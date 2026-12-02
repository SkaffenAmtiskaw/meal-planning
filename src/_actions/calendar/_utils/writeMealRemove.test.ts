import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { writeMealRemove } from './writeMealRemove';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);

const plannerId = '507f1f77bcf86cd799439011';

const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
const found = {
	day: { date: '2026-09-24', meals: [dinner] },
	index: 0,
	meal: dinner,
};

describe('writeMealRemove', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('takes the meal off the day it was found on', async () => {
		await writeMealRemove(plannerId, found);

		expect(planners.updateOne).toHaveBeenCalledOnce();
		expect(planners.updateOne).toHaveBeenCalledWith(
			{
				_id: plannerId,
				calendar: { $elemMatch: { date: '2026-09-24', 'meals._id': 'dinner' } },
			},
			{ $pull: { 'calendar.$.meals': { _id: 'dinner' } } },
		);
	});

	it('resolves to true when the meal was still on that day', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 1,
		} as never);

		expect(await writeMealRemove(plannerId, found)).toBe(true);
	});

	it('resolves to false when the meal had left that day since it was read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		expect(await writeMealRemove(plannerId, found)).toBe(false);
	});
});
