/**
 * Shared mock for #calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn')
 *   );
 *
 * A test that checks where focus goes gives its own `returnFocus` with
 * `mockReturnValue`.
 */

import { vi } from 'vitest';

export const useMealFocusReturn = vi.fn((_mealId: string) => ({
	buttonRef: { current: null as HTMLButtonElement | null },
	returnFocus: vi.fn(),
}));
