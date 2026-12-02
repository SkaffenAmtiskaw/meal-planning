import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarGridFocus } from '#calendar/_hooks/useCalendarGridFocus';

import { useMealFocusReturn } from './useMealFocusReturn';

vi.mock(
	'#calendar/_hooks/useCalendarGridFocus',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarGridFocus'),
);

const focusMeal = vi.fn();
const target = { date: '2026-09-25', fallbackDate: '2026-09-24' };

describe('useMealFocusReturn', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarGridFocus).mockReturnValue({ focusMeal });
	});

	// The button's ref is set only while the modal draws it.
	it('sends focus back to the button while the modal is open', () => {
		const { result } = renderHook(() => useMealFocusReturn('dinner'));
		const button = document.createElement('button');
		document.body.append(button);
		result.current.buttonRef.current = button;

		result.current.returnFocus(target);

		expect(document.activeElement).toBe(button);
		expect(focusMeal).not.toHaveBeenCalled();
		button.remove();
	});

	it('sends focus to the meal on the calendar once the modal has closed', () => {
		const { result } = renderHook(() => useMealFocusReturn('dinner'));

		result.current.returnFocus(target);

		expect(focusMeal).toHaveBeenCalledWith({ mealId: 'dinner', ...target });
	});
});
