import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import {
	focusMeal,
	isDayOnScreen,
} from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';

import { useGoToMeal } from './useGoToMeal';

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

const showDay = vi.fn();

const goToDinner = (target: MealFocusTargetKind = 'card') => {
	const { result } = renderHook(() => useGoToMeal());
	result.current({ target, mealId: 'dinner', date: '2026-12-17' });
};

describe('useGoToMeal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			showDay,
		} as Partial<CalendarContextValue> as CalendarContextValue);
	});

	it("goes to the meal's day when it isn't showing", () => {
		isDayOnScreen.mockReturnValueOnce(false);

		goToDinner();

		expect(isDayOnScreen).toHaveBeenCalledExactlyOnceWith('2026-12-17');
		expect(showDay).toHaveBeenCalledExactlyOnceWith('2026-12-17');
	});

	it('leaves the calendar where it is when the day is showing, such as a gray day of the next month', () => {
		goToDinner();

		expect(showDay).not.toHaveBeenCalled();
	});

	it.each([
		['card', true],
		['card', false],
		['editButton', true],
		['editButton', false],
	] as const)("asks for the meal's %s, or its day if that isn't drawn, when the day showing is %s", (target, showing) => {
		isDayOnScreen.mockReturnValueOnce(showing);

		goToDinner(target);

		expect(focusMeal).toHaveBeenCalledExactlyOnceWith({
			target,
			mealId: 'dinner',
			date: '2026-12-17',
			fallbackDate: '2026-12-17',
		});
	});
});
