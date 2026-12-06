/**
 * Shared mock for #calendar/_components/_hooks/useGoToDate/useGoToDate.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useGoToDate/useGoToDate', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useGoToDate')
 *   );
 *
 * `useGoToDate` gives a function that does nothing. A test that checks it
 * gives its own:
 *   vi.mocked(useGoToDate).mockReturnValue(goToDate)
 */

import { vi } from 'vitest';

import type { DateTime } from 'luxon';

export const useGoToDate = vi.fn(() => (_date: DateTime) => {});
