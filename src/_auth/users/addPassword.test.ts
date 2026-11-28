import { afterEach, describe, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';

import { addAuthUserPassword } from './addPassword';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

describe('addAuthUserPassword', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('returns false and links nothing when no user has the email', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(null);

		const result = await addAuthUserPassword(
			auth,
			'user@example.com',
			'password123',
		);

		expect(result).toBe(false);
		expect(adapter.linkAccount).not.toHaveBeenCalled();
	});

	test('links a credential account with the hashed password, keyed by the user id', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce({
			user: { id: 'ba-user-id' },
			accounts: [],
		});
		adapter.hashPassword.mockResolvedValueOnce('hashed-password');

		const result = await addAuthUserPassword(
			auth,
			'user@example.com',
			'password123',
		);

		expect(result).toBe(true);
		expect(adapter.hashPassword).toHaveBeenCalledWith('password123');
		expect(adapter.linkAccount).toHaveBeenCalledWith({
			userId: 'ba-user-id',
			providerId: 'credential',
			accountId: 'ba-user-id',
			password: 'hashed-password',
		});
	});
});
