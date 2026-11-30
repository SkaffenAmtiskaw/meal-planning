import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type DishInterface, isSavedItemId } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';
import { reportError } from '@/_reporting/reportError';

import { markSavedItemsUsed } from './markSavedItemsUsed';

vi.mock('@/_models/calendar', () => ({
	isSavedItemId: vi.fn(() => false),
}));
vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

const plannerId = '507f1f77bcf86cd799439011';
const now = new Date('2026-11-26T10:00:00Z');

const dishes: DishInterface[] = [
	{ _id: 'soup', name: 'Soup', source: 'saved-1' },
	{ _id: 'bread', name: 'Bread', source: { ref: 'p. 12' } },
	{ _id: 'pie', name: 'Pie', source: 'saved-2' },
];

const linksSavedItems = () =>
	vi
		.mocked(isSavedItemId)
		.mockImplementation(
			(source) => source === 'saved-1' || source === 'saved-2',
		);

describe('markSavedItemsUsed', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.useFakeTimers({ now });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('stamps the saved items the dishes link as used now, in one write', async () => {
		linksSavedItems();

		await markSavedItemsUsed(plannerId, dishes);

		expect(planners.updateOne).toHaveBeenCalledOnce();
		expect(planners.updateOne).toHaveBeenCalledWith(
			{ _id: plannerId },
			{ $set: { 'saved.$[item].lastUsedAt': now } },
			{ arrayFilters: [{ 'item._id': { $in: ['saved-1', 'saved-2'] } }] },
		);
	});

	it('writes nothing when no dish links a saved item', async () => {
		await markSavedItemsUsed(plannerId, dishes);

		expect(planners.updateOne).not.toHaveBeenCalled();
	});

	// The meal is stored by then, so a failed stamp only leaves its recipes where they were in the list.
	it('reports a failed stamp rather than throwing', async () => {
		linksSavedItems();
		const error = new Error('write failed');
		vi.mocked(planners.updateOne).mockRejectedValueOnce(error);

		await expect(
			markSavedItemsUsed(plannerId, dishes),
		).resolves.toBeUndefined();

		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('reports nothing when the stamp succeeds', async () => {
		linksSavedItems();

		await markSavedItemsUsed(plannerId, dishes);

		expect(reportError).not.toHaveBeenCalled();
	});
});
