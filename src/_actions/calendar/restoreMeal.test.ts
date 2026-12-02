import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import type { MealInterface } from '@/_models/calendar';

import { restoreMeal } from './restoreMeal';

import { ensureDay } from './_utils/ensureDay';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { writeMealRestore } from './_utils/writeMealRestore';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock('./_utils/ensureDay', () => ({
	ensureDay: vi.fn(async () => true),
}));
vi.mock(
	'@/_actions/calendar/_utils/markSavedItemsUsed',
	async () =>
		await import('#mocks/@/_actions/calendar/_utils/markSavedItemsUsed'),
);
vi.mock('./_utils/writeMealRestore', () => ({
	writeMealRestore: vi.fn(async () => {}),
}));

const plannerId = '507f1f77bcf86cd799439011';
const recipeId = '507f1f77bcf86cd799439012';

const dinner: MealInterface = {
	_id: '507f1f77bcf86cd799439013',
	name: 'Dinner - Meatless',
	dishes: [
		{ _id: '507f1f77bcf86cd799439014', name: 'Refried Beans' },
		{
			_id: '507f1f77bcf86cd799439015',
			name: 'Chilaquiles Verdes',
			source: recipeId,
		},
	],
};

const restoreDinner = (index = 1) =>
	restoreMeal({ plannerId, date: '2026-09-22', index, meal: dinner });

describe('restoreMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(ensureDay).mockResolvedValue(true);
	});

	it("checks write access to the meal's planner", async () => {
		await restoreDinner();

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it('makes sure the planner has the meal’s day', async () => {
		await restoreDinner();

		expect(ensureDay).toHaveBeenCalledWith(plannerId, '2026-09-22');
	});

	it('puts the meal back at its place, with its ids and dishes', async () => {
		const result = await restoreDinner();

		expect(writeMealRestore).toHaveBeenCalledWith(
			plannerId,
			'2026-09-22',
			1,
			dinner,
		);
		expect(result).toEqual({ ok: true, data: undefined });
	});

	it('passes a place past the end of the day to the write, which puts the meal at the end', async () => {
		await restoreDinner(5);

		expect(writeMealRestore).toHaveBeenCalledWith(
			plannerId,
			'2026-09-22',
			5,
			dinner,
		);
	});

	it('returns ok when called again, since the write stores no second copy', async () => {
		await restoreDinner();
		const result = await restoreDinner();

		expect(result).toEqual({ ok: true, data: undefined });
	});

	it('returns Planner not found, and writes nothing, when the planner is gone', async () => {
		vi.mocked(ensureDay).mockResolvedValueOnce(false);

		const result = await restoreDinner();

		expect(writeMealRestore).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Planner not found' });
	});

	it('rejects a meal that does not match the stored meal’s shape', async () => {
		const result = await restoreMeal({
			plannerId,
			date: '2026-09-22',
			index: 1,
			meal: { ...dinner, _id: 'not-an-id' },
		});

		expect(result.ok).toBe(false);
		expect(writeMealRestore).not.toHaveBeenCalled();
	});

	it("leaves saved recipes' last-used dates alone", async () => {
		await restoreDinner();

		expect(markSavedItemsUsed).not.toHaveBeenCalled();
	});

	it("invalidates only the planner's calendar", async () => {
		await restoreDinner();

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
	});
});
