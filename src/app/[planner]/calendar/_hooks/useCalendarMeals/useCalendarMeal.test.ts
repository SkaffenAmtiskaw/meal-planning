import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';

import { useCalendarMeal } from './useCalendarMeal';
import { useCalendarMeals } from './useCalendarMeals';

vi.mock('./useCalendarMeals', () => ({ useCalendarMeals: vi.fn() }));

const lunch = makeCalendarMeal({ id: 'meal-1' });
const dinner = makeCalendarMeal({ id: 'meal-2' });

describe('useCalendarMeal', () => {
	beforeEach(() => {
		vi.mocked(useCalendarMeals).mockReturnValue([lunch, dinner]);
	});

	it("finds the meal by id in the calendar's meals", () => {
		const { result } = renderHook(() => useCalendarMeal('meal-2'));

		expect(result.current).toBe(dinner);
	});

	it.each([
		{ mealId: undefined, reason: 'no id' },
		{ mealId: 'meal-missing', reason: "an id the calendar doesn't have" },
	])('gives null for $reason', ({ mealId }) => {
		const { result } = renderHook(() => useCalendarMeal(mealId));

		expect(result.current).toBeNull();
	});
});
