import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	focusSelectedDay,
	isDayOnScreen,
} from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';

import { useKeepPlace } from './useKeepPlace';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

const goBack = vi.fn();

// Presses × on a bar about December 20.
const close = (bar: { onPage: boolean }) => {
	const { result } = renderHook(() => useKeepPlace());
	result.current('2026-12-20', goBack)(bar);
};

describe('useKeepPlace', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("goes back when the change's day is on screen", () => {
		isDayOnScreen.mockReturnValueOnce(true);

		close({ onPage: true });

		expect(isDayOnScreen).toHaveBeenCalledWith('2026-12-20');
		expect(goBack).toHaveBeenCalledOnce();
		expect(focusSelectedDay).not.toHaveBeenCalled();
	});

	it("focuses the selected day when the change's day is off screen", () => {
		isDayOnScreen.mockReturnValueOnce(false);

		close({ onPage: true });

		expect(focusSelectedDay).toHaveBeenCalledOnce();
		expect(goBack).not.toHaveBeenCalled();
	});

	// The page behind a modal can't take focus, whichever days it shows.
	it('goes back while a modal is open, even with the day off screen', () => {
		isDayOnScreen.mockReturnValue(false);

		close({ onPage: false });

		expect(goBack).toHaveBeenCalledOnce();
		expect(focusSelectedDay).not.toHaveBeenCalled();
	});
});
