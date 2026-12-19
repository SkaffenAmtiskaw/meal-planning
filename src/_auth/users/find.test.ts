import { afterEach, describe, expect, test, vi } from 'vitest';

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

describe('findAuthUser', () => {
	test('returns the user found by email, without their accounts', async () => {
		const user = { id: 'ba-user-id' };
		adapter.findUserByEmail.mockResolvedValueOnce({ user, accounts: [] });

		const result = await findAuthUser(auth, 'user@example.com');

		expect(result).toBe(user);
		expect(authAdapter).toHaveBeenCalledWith(auth);
		expect(adapter.findUserByEmail).toHaveBeenCalledWith('user@example.com');
	});

	test('returns null when no user has the email', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(null);

		expect(await findAuthUser(auth, 'user@example.com')).toBeNull();
	});
});
