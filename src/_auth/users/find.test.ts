import { afterEach, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';
import { authAdapter } from '@/_auth/_adapter/adapter';

import { findAuthUser } from './find';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

afterEach(() => {
	vi.resetAllMocks();
});

test('findAuthUser returns the user found by email, with their accounts', async () => {
	const found = { user: { id: 'ba-user-id' }, accounts: [] };
	adapter.findUserByEmail.mockResolvedValueOnce(found);

	const result = await findAuthUser(auth, 'user@example.com');

	expect(result).toBe(found);
	expect(authAdapter).toHaveBeenCalledWith(auth);
	expect(adapter.findUserByEmail).toHaveBeenCalledWith('user@example.com');
});
