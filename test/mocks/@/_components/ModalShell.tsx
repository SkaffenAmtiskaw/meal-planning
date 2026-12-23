/**
 * Shared mock for `ModalShell`, for a test that mocks `@/_components` or the
 * `ModalShell` folder.
 *
 * Usage, with the other parts of `@/_components` the test needs:
 *   vi.mock('@/_components', async () => ({
 *     ...(await import('#mocks/@/_components/ModalShell')),
 *   }));
 *
 * It draws its children whether or not it's open, so a test reads `opened`
 * from the props it was given.
 */

import { vi } from 'vitest';

import type { ReactNode } from 'react';

export const ModalShell = vi.fn(
	({ children }: { children: ReactNode }) => children,
);
