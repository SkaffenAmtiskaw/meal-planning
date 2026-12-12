/**
 * Shared mock for @/_actions/auth/checkAuthOrRedirect.
 *
 * Usage in a test file:
 *   vi.mock('@/_actions/auth/checkAuthOrRedirect', async () => await import('#mocks/@/_actions/auth/checkAuthOrRedirect'))
 *
 * Default implementations survive `vi.resetAllMocks()`. Use
 * `vi.mocked(checkAuthOrRedirect).mockReturnValueOnce(...)` etc. to override for a single test.
 */

import { vi } from 'vitest';

import { authorizedOwner } from './checkAuth';

export const checkAuthOrRedirect = vi.fn(async () => authorizedOwner);
