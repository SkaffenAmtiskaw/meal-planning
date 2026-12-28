/**
 * Shared mock for #calendar/_components/_hooks/useCalendarFocus.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useCalendarFocus', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus')
 *   );
 *
 * `useCalendarFocus` gives the `focusMeal`, `focusDay`, `isDayOnScreen` and
 * `focusSelectedDay` spies exported here. Every day is on screen, and the focus
 * spies do nothing. `useFocusIfLost` gives the `focusIfLost` spy, which does
 * nothing either. A test that checks a spy imports it from this mock.
 * `useRegisterCalendarFocus` records the view it's given, and
 * `registeredView()` gives a test the latest one, to send it a request. The
 * provider only renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type {
	CalendarFocusView,
	MealFocusRequest,
} from '#calendar/_components/_hooks/useCalendarFocus/types';

export const focusMeal = vi.fn((_request: MealFocusRequest) => {});
export const focusDay = vi.fn((_date: string) => {});
export const isDayOnScreen = vi.fn((_date: string) => true);
export const focusSelectedDay = vi.fn(() => {});

export const useCalendarFocus = vi.fn(() => ({
	focusMeal,
	focusDay,
	isDayOnScreen,
	focusSelectedDay,
}));

export const focusIfLost = vi.fn((_request: MealFocusRequest) => {});

export const useFocusIfLost = vi.fn(() => focusIfLost);

export const useRegisterCalendarFocus = vi.fn((_view: CalendarFocusView) => {});

export const CalendarFocusProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);

// The view the code under test registered last.
export const registeredView = (): CalendarFocusView => {
	const view = useRegisterCalendarFocus.mock.lastCall?.[0];
	if (!view) throw new Error('No view was registered.');
	return view;
};
