/**
 * Shared mock for #calendar/_components/_hooks/useCalendarFocus.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useCalendarFocus', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus')
 *   );
 *
 * `useCalendarFocus` gives a `focusMeal` that does nothing. A test that
 * checks it gives its own:
 *   vi.mocked(useCalendarFocus).mockReturnValue({ focusMeal })
 * `useRegisterCalendarFocus` records the view it's given, and
 * `registeredView()` gives a test the latest one, to send it a request. The
 * provider only renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type {
	CalendarFocusView,
	MealFocusRequest,
} from '@/app/[planner]/calendar/_components/_hooks/useCalendarFocus/types';

export const useCalendarFocus = vi.fn(() => ({
	focusMeal: (_request: MealFocusRequest) => {},
}));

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
