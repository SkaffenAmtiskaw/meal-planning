/**
 * Shared mock for @/_actions/calendar/zAddMealInput.
 *
 * Usage in a test file:
 *   vi.mock('@/_actions/calendar/zAddMealInput', async () => await import('#mocks/@/_actions/calendar/zAddMealInput'))
 *
 * Default implementations survive `vi.resetAllMocks()`. Use
 * `vi.mocked(zAddMealInput.safeParse).mockReturnValueOnce(...)` etc. to override for a single test.
 */

import { vi } from 'vitest';

export const zAddMealInput = {
	safeParse: vi.fn(() => ({ success: true, data: {} })),
};
