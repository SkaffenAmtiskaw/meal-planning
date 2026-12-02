import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';

import { addMeal } from './addMeal';
import { zAddMealInput } from './zAddMealInput';

import { appendMeal } from './_utils/appendMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { toStoredMeal } from './_utils/toStoredMeal';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock(
	'@/_actions/calendar/zAddMealInput',
	async () => await import('#mocks/@/_actions/calendar/zAddMealInput'),
);
vi.mock('./_utils/appendMeal', () => ({
	appendMeal: vi.fn(async () => true),
}));
vi.mock(
	'@/_actions/calendar/_utils/markSavedItemsUsed',
	async () =>
		await import('#mocks/@/_actions/calendar/_utils/markSavedItemsUsed'),
);
vi.mock('./_utils/toStoredMeal', () => ({
	toStoredMeal: vi.fn(),
}));

const plannerId = '507f1f77bcf86cd799439011';

const mealInput = {
	date: '2024-06-15',
	mealName: 'Lunch',
	dishes: [{ name: 'Soup' }],
};
const validData = { plannerId, ...mealInput };

const stored = {
	_id: 'meal-id',
	name: 'Lunch',
	dishes: [{ _id: 'soup-id', name: 'Soup' }],
};

describe('addMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(zAddMealInput.safeParse).mockReturnValue({
			success: true,
			data: validData,
		} as never);
		vi.mocked(appendMeal).mockResolvedValue(true);
		vi.mocked(toStoredMeal).mockReturnValue(stored);
	});

	it("checks write access to the meal's planner", async () => {
		await addMeal(validData);

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("stores the meal, made from the form's input, after the day's other meals", async () => {
		await addMeal(validData);

		expect(toStoredMeal).toHaveBeenCalledWith(mealInput);
		expect(appendMeal).toHaveBeenCalledWith(plannerId, '2024-06-15', stored);
	});

	it("marks the stored meal's linked saved items used", async () => {
		await addMeal(validData);

		expect(markSavedItemsUsed).toHaveBeenCalledWith(plannerId, stored.dishes);
	});

	it('returns Planner not found and marks nothing when there is no such planner', async () => {
		vi.mocked(appendMeal).mockResolvedValueOnce(false);

		const result = await addMeal(validData);

		expect(markSavedItemsUsed).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Planner not found' });
	});

	it("invalidates the planner's calendar and saved items and returns no data", async () => {
		const result = await addMeal(validData);

		expect(invalidate).toHaveBeenCalledWith([
			plannerCache.calendar(plannerId),
			plannerCache.saved(plannerId),
		]);
		expect(result).toEqual({ ok: true, data: undefined });
	});
});
