import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { dayAsRead } from './dayAsRead';
import { writeMealSwap } from './writeMealSwap';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock('./dayAsRead', () => ({
	dayAsRead: vi.fn(() => ({ asRead: true })),
}));

const plannerId = '507f1f77bcf86cd799439011';

const lunch = { _id: 'lunch', name: 'Lunch', dishes: [] };
const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
const found = {
	day: { date: '2026-09-24', meals: [lunch, dinner] },
	index: 1,
	meal: dinner,
};

describe('writeMealSwap', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("trades the meal's place with its neighbour's, only while the day is still as read", async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 1,
		} as never);

		const written = await writeMealSwap(plannerId, found, 0);

		expect(dayAsRead).toHaveBeenCalledWith(plannerId, found);
		expect(planners.updateOne).toHaveBeenCalledWith(
			{ asRead: true },
			{
				$set: {
					'calendar.$[day].meals.1': lunch,
					'calendar.$[day].meals.0': dinner,
				},
			},
			{ arrayFilters: [{ 'day.date': '2026-09-24' }] },
		);
		expect(written).toBe(true);
	});

	it('resolves to false when the day changed after it was read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		expect(await writeMealSwap(plannerId, found, 0)).toBe(false);
	});
});
