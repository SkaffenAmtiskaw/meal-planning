import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';

import { useMealFocusReturn } from './useMealFocusReturn';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

const focusMeal = vi.fn();
const days = { date: '2026-09-25', fallbackDate: '2026-09-24' };

describe('useMealFocusReturn', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarFocus).mockReturnValue({
			focusMeal,
			focusDay: vi.fn(),
		});
	});

	// The button's ref is set only while the button is drawn.
	it('sends focus back to the button while it is on screen', () => {
		const { result } = renderHook(() => useMealFocusReturn('dinner'));
		const button = document.createElement('button');
		document.body.append(button);
		result.current.buttonRef.current = button;

		result.current.returnFocus(days);

		expect(document.activeElement).toBe(button);
		expect(focusMeal).not.toHaveBeenCalled();
		button.remove();
	});

	it("sends focus to the meal's card on the calendar once the button is gone", () => {
		const { result } = renderHook(() => useMealFocusReturn('dinner'));

		result.current.returnFocus(days);

		expect(focusMeal).toHaveBeenCalledWith({
			target: 'card',
			mealId: 'dinner',
			...days,
		});
	});
});
