import { afterEach, describe, expect, test, vi } from 'vitest';

import { authAdapter } from './adapter';

const internalAdapter = {
	findUserByEmail: vi.fn(),
	updateUserByEmail: vi.fn(),
	linkAccount: vi.fn(),
	deleteUser: vi.fn(),
};
const hash = vi.fn();

const auth = {
	$context: Promise.resolve({ internalAdapter, password: { hash } }),
} as never;

describe('authAdapter', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('findUserByEmail looks the user up by email with their accounts', async () => {
		const found = {
			user: { id: 'ba-user-id' },
			accounts: [{ providerId: 'google' }],
		};
		internalAdapter.findUserByEmail.mockResolvedValueOnce(found);

		const adapter = await authAdapter(auth);
		const result = await adapter.findUserByEmail('user@example.com');

		expect(result).toEqual(found);
		expect(internalAdapter.findUserByEmail).toHaveBeenCalledWith(
			'user@example.com',
			{ includeAccounts: true },
		);
	});

	test('findUserByEmail returns null when no user has the email', async () => {
		internalAdapter.findUserByEmail.mockResolvedValueOnce(null);

		const adapter = await authAdapter(auth);

		expect(await adapter.findUserByEmail('user@example.com')).toBeNull();
	});

	test('updateUserEmail updates the user found by the current email', async () => {
		const adapter = await authAdapter(auth);
		await adapter.updateUserEmail('old@example.com', 'new@example.com');

		expect(internalAdapter.updateUserByEmail).toHaveBeenCalledWith(
			'old@example.com',
			{ email: 'new@example.com' },
		);
	});

	test('linkAccount links the account it is given', async () => {
		const account = {
			userId: 'ba-user-id',
			providerId: 'google',
			accountId: 'google-id',
		};

		const adapter = await authAdapter(auth);
		await adapter.linkAccount(account);

		expect(internalAdapter.linkAccount).toHaveBeenCalledWith(account);
	});

	test('deleteUser deletes the user with the id', async () => {
		const adapter = await authAdapter(auth);
		await adapter.deleteUser('ba-user-id');

		expect(internalAdapter.deleteUser).toHaveBeenCalledWith('ba-user-id');
	});

	test('hashPassword hashes with better-auth', async () => {
		hash.mockResolvedValueOnce('hashed-password');

		const adapter = await authAdapter(auth);

		expect(await adapter.hashPassword('password123')).toBe('hashed-password');
		expect(hash).toHaveBeenCalledWith('password123');
	});
});
