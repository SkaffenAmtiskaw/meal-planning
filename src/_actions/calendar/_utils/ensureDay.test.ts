import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { ensureDay } from './ensureDay';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);

const plannerId = '507f1f77bcf86cd799439011';
const date = '2026-09-26';

const noMatch = { matchedCount: 0 } as never;

describe('ensureDay', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('adds an empty day only if the planner has no day with the date', async () => {
		const result = await ensureDay(plannerId, date);

		expect(planners.updateOne).toHaveBeenCalledWith(
			{ _id: plannerId, 'calendar.date': { $ne: date } },
			{ $push: { calendar: { date, meals: [] } } },
		);
		expect(planners.countDocuments).not.toHaveBeenCalled();
		expect(result).toBe(true);
	});

	// A day that was already there and one another request has just added look the same: the push matches nothing.
	it('counts a day that is already there as there', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce(noMatch);
		vi.mocked(planners.countDocuments).mockResolvedValueOnce(1);

		const result = await ensureDay(plannerId, date);

		expect(planners.countDocuments).toHaveBeenCalledWith({ _id: plannerId });
		expect(result).toBe(true);
	});

	it('resolves to false when there is no such planner', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce(noMatch);
		vi.mocked(planners.countDocuments).mockResolvedValueOnce(0);

		expect(await ensureDay(plannerId, date)).toBe(false);
	});
});
