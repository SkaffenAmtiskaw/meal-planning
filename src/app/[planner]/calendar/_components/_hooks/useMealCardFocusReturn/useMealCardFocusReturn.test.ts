import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

import { useMealCardFocusReturn } from './useMealCardFocusReturn';

vi.mock(
	'#calendar/_hooks/useCalendarFocus',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarFocus'),
);

const focusMeal = vi.fn();

describe('useMealCardFocusReturn', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarFocus).mockReturnValue({ focusMeal });
	});

	it("sends focus to the meal's card on the day it's given", () => {
		const { result } = renderHook(() => useMealCardFocusReturn('dinner'));

		result.current.returnFocus({
			date: '2026-11-26',
			fallbackDate: '2026-11-24',
		});

		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'dinner',
			date: '2026-11-26',
			fallbackDate: '2026-11-24',
		});
	});
});
