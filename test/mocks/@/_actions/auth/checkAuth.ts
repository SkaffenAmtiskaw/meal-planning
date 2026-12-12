/**
 * Shared mock for @/_actions/auth/checkAuth.
 *
 * Usage in a test file:
 *   vi.mock('@/_actions/auth/checkAuth', async () => await import('#mocks/@/_actions/auth/checkAuth'))
 *
 * Default implementations survive `vi.resetAllMocks()`. Use
 * `vi.mocked(checkAuth).mockReturnValueOnce(...)` etc. to override for a single test.
 */

import { vi } from 'vitest';

/** The result both access-check mocks return by default: an authorized owner. */
export const authorizedOwner = {
	type: 'authorized' as const,
	accessLevel: 'owner' as const,
	user: {
		_id: 'user-id',
		email: 'user@example.com',
		name: 'Test User',
		planners: [{ planner: '507f1f77bcf86cd799439011', accessLevel: 'owner' }],
	},
};

export const checkAuth = vi.fn(async () => authorizedOwner);
