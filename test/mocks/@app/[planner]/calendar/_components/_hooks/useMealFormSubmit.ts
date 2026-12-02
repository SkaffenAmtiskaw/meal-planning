/**
 * Shared mock for the calendar's _hooks/useMealFormSubmit.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useMealFormSubmit', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useMealFormSubmit')
 *   );
 *
 * By default nothing is saving and nothing failed. Override in specific tests with:
 *   vi.mocked(useMealFormSubmit).mockReturnValueOnce({ ..., status: 'loading' })
 */

import { vi } from 'vitest';

import type { useMealFormSubmit as useMealFormSubmitType } from '@/app/[planner]/calendar/_components/_hooks/useMealFormSubmit';

export const useMealFormSubmit = vi.fn<typeof useMealFormSubmitType>(() => ({
	onSubmit: vi.fn(),
	status: 'idle',
	error: null,
	reset: vi.fn(),
}));
