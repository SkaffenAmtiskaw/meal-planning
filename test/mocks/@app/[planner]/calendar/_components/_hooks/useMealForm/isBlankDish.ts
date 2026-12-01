/**
 * Shared mock for the calendar's _hooks/useMealForm/isBlankDish.
 *
 * Usage in a test file beside it:
 *   vi.mock('./isBlankDish', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm/isBlankDish')
 *   );
 *
 * By default no dish is blank. Override in specific tests with:
 *   vi.mocked(isBlankDish).mockReturnValueOnce(true)
 */

import { vi } from 'vitest';

export const isBlankDish = vi.fn(() => false);
