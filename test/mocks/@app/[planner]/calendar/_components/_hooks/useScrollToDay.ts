/**
 * Shared mock for #calendar/_components/_hooks/useScrollToDay.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useScrollToDay', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useScrollToDay')
 *   );
 *
 * `useScrollToDay` gives a `scrollToDay` that does nothing. A test that
 * checks it gives its own:
 *   vi.mocked(useScrollToDay).mockReturnValue({ scrollToDay })
 * `useRegisterScrollToDay` records the list it's given. The provider only
 * renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type { DateTime } from 'luxon';

import type { ScrollToDayList } from '@/app/[planner]/calendar/_components/_hooks/useScrollToDay/types';

export const useScrollToDay = vi.fn(() => ({
	scrollToDay: (_day: DateTime) => {},
}));

export const useRegisterScrollToDay = vi.fn((_list: ScrollToDayList) => {});

export const ScrollToDayProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);
