/**
 * Shared mock for #calendar/_components/_hooks/useKeepPlace/useKeepPlace.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useKeepPlace/useKeepPlace', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useKeepPlace/useKeepPlace')
 *   );
 *
 * `useKeepPlace` gives the `keepPlace` spy exported here, whose × always goes
 * back, as it does when the change's day is on screen. A test that checks
 * which day a bar is about imports the spy from this mock.
 */

import { vi } from 'vitest';

export const keepPlace = vi.fn(
	(_date: string, goBack: () => void) => () => goBack(),
);

export const useKeepPlace = vi.fn(() => keepPlace);
