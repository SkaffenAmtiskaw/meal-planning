import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import type { MealInterface } from '@/_models/calendar';

import { deleteMeal } from './deleteMeal';

import { findMeal } from './_utils/findMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { writeMealRemove } from './_utils/writeMealRemove';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock('./_utils/findMeal', () => ({
	findMeal: vi.fn(),
}));
vi.mock(
	'@/_actions/calendar/_utils/markSavedItemsUsed',
	async () =>
		await import('#mocks/@/_actions/calendar/_utils/markSavedItemsUsed'),
);
vi.mock('./_utils/writeMealRemove', () => ({
	writeMealRemove: vi.fn(async () => true),
}));

const plannerId = '507f1f77bcf86cd799439011';
const recipeId = '507f1f77bcf86cd799439012';

const meal = (id: string): MealInterface => ({ _id: id, name: id, dishes: [] });
const dinner: MealInterface = {
	_id: 'dinner',
	name: 'Dinner - Meatless',
	dishes: [
		{ _id: 'beans', name: 'Refried Beans' },
		{ _id: 'chilaquiles', name: 'Chilaquiles Verdes', source: recipeId },
	],
};
const tuesday = {
	date: '2026-09-22',
	meals: [meal('breakfast'), dinner, meal('dessert')],
};
const found = { day: tuesday, index: 1, meal: dinner };

const deleteDinner = () => deleteMeal({ plannerId, mealId: 'dinner' });

describe('deleteMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(findMeal).mockResolvedValue(found);
		vi.mocked(writeMealRemove).mockResolvedValue(true);
	});

	it("checks write access to the meal's planner", async () => {
		await deleteDinner();

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("finds the meal in the meal's planner", async () => {
		await deleteDinner();

		expect(findMeal).toHaveBeenCalledWith(plannerId, 'dinner');
	});

	it('takes the meal off its day and returns it as stored, with its date and place, for an Undo', async () => {
		const result = await deleteDinner();

		expect(writeMealRemove).toHaveBeenCalledWith(plannerId, found);
		expect(result).toEqual({
			ok: true,
			data: { date: '2026-09-22', index: 1, meal: dinner },
		});
	});

	it('returns Meal not found, and removes nothing, when no planner holds the meal', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(undefined);

		const result = await deleteDinner();

		expect(writeMealRemove).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns Meal not found when the meal left its day after it was read', async () => {
		vi.mocked(writeMealRemove).mockResolvedValueOnce(false);

		const result = await deleteDinner();

		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it("leaves saved recipes' last-used dates alone", async () => {
		await deleteDinner();

		expect(markSavedItemsUsed).not.toHaveBeenCalled();
	});

	it("invalidates only the planner's calendar", async () => {
		await deleteDinner();

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
	});
});
