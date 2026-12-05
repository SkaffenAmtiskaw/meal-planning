import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import type { MealInterface } from '@/_models/calendar';

import { reorderMeal } from './reorderMeal';

import { findMeal } from './_utils/findMeal';
import { writeMealSwap } from './_utils/writeMealSwap';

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
vi.mock('./_utils/writeMealSwap', () => ({
	writeMealSwap: vi.fn(async () => true),
}));

const plannerId = '507f1f77bcf86cd799439011';

const meal = (id: string): MealInterface => ({ _id: id, name: id, dishes: [] });
const lunch = meal('lunch');
const dinner = meal('dinner');
const sunday = { date: '2026-09-27', meals: [lunch, dinner] };
const foundLunch = { day: sunday, index: 0, meal: lunch };
const foundDinner = { day: sunday, index: 1, meal: dinner };

describe('reorderMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(findMeal).mockResolvedValue(foundDinner);
		vi.mocked(writeMealSwap).mockResolvedValue(true);
	});

	it("checks write access to the meal's planner", async () => {
		await reorderMeal({ plannerId, mealId: 'dinner', direction: 'up' });

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("finds the meal in the meal's planner", async () => {
		await reorderMeal({ plannerId, mealId: 'dinner', direction: 'up' });

		expect(findMeal).toHaveBeenCalledWith(plannerId, 'dinner');
	});

	it('moves the meal up by trading places with the meal before it', async () => {
		const result = await reorderMeal({
			plannerId,
			mealId: 'dinner',
			direction: 'up',
		});

		expect(writeMealSwap).toHaveBeenCalledWith(plannerId, foundDinner, 0);
		expect(result).toEqual({ ok: true, data: { passedName: 'lunch' } });
	});

	it('moves the meal down by trading places with the meal after it', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(foundLunch);

		const result = await reorderMeal({
			plannerId,
			mealId: 'lunch',
			direction: 'down',
		});

		expect(writeMealSwap).toHaveBeenCalledWith(plannerId, foundLunch, 1);
		expect(result).toEqual({ ok: true, data: { passedName: 'dinner' } });
	});

	// A menu drawn before another member added a meal still shows the old neighbour, so the caller names the meal stored now.
	it('names the meal stored beside it when the save runs', async () => {
		const snack = meal('snack');
		const changedSunday = { date: sunday.date, meals: [lunch, snack, dinner] };
		vi.mocked(findMeal).mockResolvedValueOnce({
			day: changedSunday,
			index: 2,
			meal: dinner,
		});

		const result = await reorderMeal({
			plannerId,
			mealId: 'dinner',
			direction: 'up',
		});

		expect(result).toEqual({ ok: true, data: { passedName: 'snack' } });
	});

	it.each([
		['up', 'the first meal', foundLunch],
		['down', 'the last meal', foundDinner],
	] as const)('refuses to move %s %s of its day, and writes nothing', async (direction, _which, found) => {
		vi.mocked(findMeal).mockResolvedValueOnce(found);

		const result = await reorderMeal({
			plannerId,
			mealId: found.meal._id,
			direction,
		});

		expect(writeMealSwap).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal cannot move' });
	});

	it('returns Meal not found, and writes nothing, when no planner holds the meal', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(undefined);

		const result = await reorderMeal({
			plannerId,
			mealId: 'dinner',
			direction: 'up',
		});

		expect(writeMealSwap).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns a failure when the day changed after it was read, such as its neighbour being deleted', async () => {
		vi.mocked(writeMealSwap).mockResolvedValueOnce(false);

		const result = await reorderMeal({
			plannerId,
			mealId: 'dinner',
			direction: 'up',
		});

		expect(result).toEqual({ ok: false, error: 'Day changed' });
	});

	it("invalidates the planner's calendar", async () => {
		await reorderMeal({ plannerId, mealId: 'dinner', direction: 'up' });

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
	});
});
