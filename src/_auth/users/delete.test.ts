import { afterEach, describe, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';

import { deleteAuthUser } from './delete';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

describe('deleteAuthUser', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('deletes the user found by email', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce({
			user: { id: 'ba-user-id' },
			accounts: [],
		});

		await deleteAuthUser(auth, 'user@example.com');

		expect(adapter.deleteUser).toHaveBeenCalledWith('ba-user-id');
	});

	test('deletes nothing when no user has the email', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(null);

		await deleteAuthUser(auth, 'user@example.com');

		expect(adapter.deleteUser).not.toHaveBeenCalled();
	});
});
