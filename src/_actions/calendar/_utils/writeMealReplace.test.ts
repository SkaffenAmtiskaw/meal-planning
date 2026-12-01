import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { mealAsRead } from './mealAsRead';
import { writeMealReplace } from './writeMealReplace';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock('./mealAsRead', () => ({
	mealAsRead: vi.fn(() => ({ asRead: true })),
}));

const plannerId = '507f1f77bcf86cd799439011';

const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
const renamed = { ...dinner, name: 'Supper' };
const found = {
	day: { date: '2026-09-24', meals: [dinner] },
	index: 0,
	meal: dinner,
};

describe('writeMealReplace', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('writes the meal over itself on its day, only while it is still as read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 1,
		} as never);

		const written = await writeMealReplace(plannerId, found, renamed);

		expect(mealAsRead).toHaveBeenCalledWith(plannerId, found);
		expect(planners.updateOne).toHaveBeenCalledWith(
			{ asRead: true },
			{ $set: { 'calendar.$[day].meals.$[meal]': renamed } },
			{
				arrayFilters: [{ 'day.date': '2026-09-24' }, { 'meal._id': 'dinner' }],
			},
		);
		expect(written).toBe(true);
	});

	it('resolves to false when the meal changed after it was read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		expect(await writeMealReplace(plannerId, found, renamed)).toBe(false);
	});
});
