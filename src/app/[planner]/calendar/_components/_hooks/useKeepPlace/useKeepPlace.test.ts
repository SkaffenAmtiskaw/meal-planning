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
const close = () => {
	const { result } = renderHook(() => useKeepPlace());
	result.current('2026-12-20', goBack)();
};

describe('useKeepPlace', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("goes back when the change's day is on screen", () => {
		isDayOnScreen.mockReturnValueOnce(true);

		close();

		expect(isDayOnScreen).toHaveBeenCalledWith('2026-12-20');
		expect(goBack).toHaveBeenCalledOnce();
		expect(focusSelectedDay).not.toHaveBeenCalled();
	});

	it("focuses the selected day when the change's day is off screen", () => {
		isDayOnScreen.mockReturnValueOnce(false);

		close();

		expect(focusSelectedDay).toHaveBeenCalledOnce();
		expect(goBack).not.toHaveBeenCalled();
	});
});
