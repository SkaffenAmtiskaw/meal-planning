/**
 * Shared mock for #calendar/_components/Calendar.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/Calendar', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/Calendar')
 *   );
 *
 * Each test sets the calendar it needs, such as with
 *   vi.mocked(useCalendarContext).mockReturnValue({ selectedDate, ... } as CalendarContextValue)
 */

import { vi } from 'vitest';

import type { useCalendarContext as useCalendarContextType } from '@/app/[planner]/calendar/_components/Calendar';

export const useCalendarContext = vi.fn<typeof useCalendarContextType>();
