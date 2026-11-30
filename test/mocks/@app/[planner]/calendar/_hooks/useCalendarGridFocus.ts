/**
 * Shared mock for #calendar/_hooks/useCalendarGridFocus.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_hooks/useCalendarGridFocus', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarGridFocus')
 *   );
 *
 * `useCalendarGridFocus` gives a `focusMeal` that does nothing. A test that
 * checks it gives its own:
 *   vi.mocked(useCalendarGridFocus).mockReturnValue({ focusMeal })
 * `useRegisterGridFocus` records the grid it's given. The provider only
 * renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type {
	GridFocus,
	MealFocusTarget,
} from '@/app/[planner]/calendar/_hooks/useCalendarGridFocus/types';

export const useCalendarGridFocus = vi.fn(() => ({
	focusMeal: (_target: MealFocusTarget) => {},
}));

export const useRegisterGridFocus = vi.fn((_grid: GridFocus) => {});

export const CalendarGridFocusProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);
