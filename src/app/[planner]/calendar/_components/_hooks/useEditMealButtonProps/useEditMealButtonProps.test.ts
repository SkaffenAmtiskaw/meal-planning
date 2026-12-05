import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useCalendarModal } from '#calendar/_hooks/useCalendarModal';

import { useEditMealButtonProps } from './useEditMealButtonProps';

vi.mock(
	'#calendar/_hooks/useCalendarModal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal'),
);

const open = vi.fn();
const meal = makeCalendarMeal({ id: 'meal-1', name: 'Dinner - Meatless' });

describe('useEditMealButtonProps', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarModal).mockReturnValue({
			state: { type: null, data: null },
			open,
			close: vi.fn(),
		});
	});

	it('names the button for its meal', () => {
		const { result } = renderHook(() => useEditMealButtonProps(meal));

		expect(result.current['aria-label']).toBe('Edit Dinner - Meatless');
	});

	it("opens the edit form for the button's meal", () => {
		const { result } = renderHook(() => useEditMealButtonProps(meal));

		result.current.onClick();

		expect(open).toHaveBeenCalledWith('edit_meal', { mealId: 'meal-1' });
	});
});
