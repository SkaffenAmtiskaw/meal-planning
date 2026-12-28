import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { useFocusIfLost } from './useFocusIfLost';
import type { CalendarFocusStep, CalendarFocusView } from './types';

const request = {
	target: 'card' as const,
	mealId: 'dinner',
	date: '2026-12-20',
};

const isDayOnScreen = vi.fn(() => true);
const view: CalendarFocusView = {
	focusMeal: vi.fn(),
	focusDay: vi.fn(),
	isDayOnScreen,
	focusSelectedDay: vi.fn(),
};

const afterRedraw = vi.fn((_step: CalendarFocusStep) => {});
const wrapper = ({ children }: { children: ReactNode }) => (
	<CalendarFocusContext.Provider
		value={{ ...view, afterRedraw, register: vi.fn() }}
	>
		{children}
	</CalendarFocusContext.Provider>
);

const focusIfLost = () =>
	renderHook(() => useFocusIfLost(), { wrapper }).result.current(request);

// Runs what the hook queued, as the provider does once the calendar has redrawn.
const redraw = () => afterRedraw.mock.lastCall?.[0](view);

const button = document.createElement('button');

describe('useFocusIfLost', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		document.body.append(button);
	});

	afterEach(() => {
		button.remove();
	});

	it('leaves focus alone while it is on something', () => {
		button.focus();

		focusIfLost();
		redraw();

		expect(view.focusMeal).not.toHaveBeenCalled();
		expect(view.focusSelectedDay).not.toHaveBeenCalled();
	});

	it('goes to the meal, or the day it was on, when the redraw takes the focused element away', () => {
		button.focus();

		focusIfLost();
		expect(view.focusMeal).not.toHaveBeenCalled();
		button.remove();
		redraw();

		expect(isDayOnScreen).toHaveBeenCalledWith('2026-12-20');
		expect(view.focusMeal).toHaveBeenCalledExactlyOnceWith(request);
		expect(view.focusSelectedDay).not.toHaveBeenCalled();
	});

	it("goes to the selected day when focus is lost and the meal's day is off screen", () => {
		isDayOnScreen.mockReturnValueOnce(false);

		focusIfLost();
		redraw();

		expect(view.focusSelectedDay).toHaveBeenCalledOnce();
		expect(view.focusMeal).not.toHaveBeenCalled();
	});

	it('throws outside a CalendarFocusProvider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => renderHook(() => useFocusIfLost())).toThrow(
			'useFocusIfLost must be used within a CalendarFocusProvider',
		);
	});
});
