/**
 * Shared mock for @/_auth/_adapter/adapter.
 *
 * Usage in a test file:
 *
 *   import { adapter } from '#mocks/@/_auth/_adapter/adapter';
 *   vi.mock('@/_auth/_adapter/adapter', async () => await import('#mocks/@/_auth/_adapter/adapter'));
 *
 * `authAdapter` resolves to `adapter`, the spies on the layer's operations. By default the lookup
 * finds no user, `hashPassword` resolves to `'hashed-password'` and the rest resolve to nothing, and
 * the defaults survive `vi.resetAllMocks()`. Use `adapter.findUserByEmail.mockResolvedValueOnce(...)`
 * etc. to override for a single test.
 */

import { vi } from 'vitest';

import type * as AuthAdapter from '@/_auth/_adapter/adapter';

type Adapter = Awaited<ReturnType<typeof AuthAdapter.authAdapter>>;

export const adapter = {
	findUserByEmail: vi.fn<Adapter['findUserByEmail']>(async () => null),
	updateUserEmail: vi.fn<Adapter['updateUserEmail']>(async () => undefined),
	linkAccount: vi.fn<Adapter['linkAccount']>(async () => undefined),
	deleteUser: vi.fn<Adapter['deleteUser']>(async () => undefined),
	hashPassword: vi.fn<Adapter['hashPassword']>(async () => 'hashed-password'),
};

export const authAdapter = vi.fn<typeof AuthAdapter.authAdapter>(
	async () => adapter,
);
