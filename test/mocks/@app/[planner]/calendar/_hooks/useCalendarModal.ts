/**
 * Shared mock for #calendar/_hooks/useCalendarModal.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_hooks/useCalendarModal', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal')
 *   );
 *
 * By default no modal is open, and `open` and `close` are fresh stubs. A test
 * that checks what's opened gives the hook its own `open`:
 *   vi.mocked(useCalendarModal).mockReturnValue({ ...value, open })
 *
 * `useOpenAddMealOnDay` returns a fresh stub, so a test that checks a click
 * gives the hook its own.
 *
 * The provider only renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type { CalendarModalContextValue } from '@/app/[planner]/calendar/_hooks/useCalendarModal';

export const useCalendarModal = vi.fn(
	(): CalendarModalContextValue => ({
		state: { type: null, data: null },
		open: vi.fn(),
		close: vi.fn(),
	}),
);

export const useOpenAddMealOnDay = vi.fn((): (() => void) => vi.fn());

export const CalendarModalProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);
