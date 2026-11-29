/**
 * Shared mock for ../../_hooks/useCalendarMeals.
 *
 * Usage in a test file:
 *   vi.mock('../../_hooks/useCalendarMeals', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals')
 *   );
 *
 * `useCalendarMeals`, `useDayMeals` and `useMealDates` return an empty array
 * by default, and `useMealDayMarks` marks no days. Override in specific tests with:
 *   vi.mocked(useCalendarMeals).mockReturnValue([...])
 *   vi.mocked(useDayMeals).mockReturnValue([...])
 *   vi.mocked(useMealDates).mockReturnValue(['2024-06-12'])
 *   vi.mocked(useMealDayMarks).mockReturnValue({ markedDates: ['2024-06-12'], markedDateLabel: 'has meals' })
 *
 * The provider only renders its children.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

import type { CalendarMeal } from '@/app/[planner]/calendar/_components/Calendar';

export const useCalendarMeals = vi.fn((): CalendarMeal[] => []);

export const useDayMeals = vi.fn((): CalendarMeal[] => []);

export const useMealDates = vi.fn((): string[] => []);

export const useMealDayMarks = vi.fn(() => ({
	markedDates: [] as string[],
	markedDateLabel: 'has meals',
}));

export const CalendarDaysProvider = vi.fn(
	({ children }: { children: ReactNode }) => children,
);
