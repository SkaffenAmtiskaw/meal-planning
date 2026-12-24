import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { APIError } from 'better-auth/api';

import { addUser } from '@/_actions/user/addUser';
import { auth } from '@/_auth';
import { deleteAuthUser } from '@/_auth/users';
import { pendingInvites } from '@/_models/database/pendingInvites';
import { reportError } from '@/_reporting/reportError';

import { signUpWithInvite } from './signUpWithInvite';

import { findInvite } from './_utils/findInvite';

vi.mock(
	'@/_actions/user/addUser',
	async () => await import('#mocks/@/_actions/user/addUser'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

vi.mock('@/_auth', () => ({
	auth: {
		api: {
			createUser: vi.fn(),
		},
	},
}));
vi.mock('@/_auth/users', async () => await import('#mocks/@/_auth/users'));

vi.mock('./_utils/findInvite', () => ({ findInvite: vi.fn() }));

vi.mock(
	'@/_models/database/pendingInvites',
	async () => await import('#mocks/@/_models/database/pendingInvites'),
);

describe('signUpWithInvite', () => {
	const token = 'valid-token-123';
	const inviteId = 'invite-id-456';
	const plannerId = 'planner-id-789';
	const email = 'newuser@example.com';
	const password = 'securePassword123';
	const name = 'Test User';

	const mockInvite = {
		_id: inviteId,
		email,
		planner: plannerId,
		accessLevel: 'write',
		token,
		expiresAt: new Date(Date.now() + 86400000),
	};

	const mockBetterAuthUser = {
		user: {
			id: 'better-auth-user-id',
			email,
			name: 'Test User',
		},
	};

	beforeAll(() => {
		vi.mocked(findInvite).mockResolvedValue({
			type: 'valid',
			invite: mockInvite as never,
		});
		vi.mocked(auth.api.createUser).mockResolvedValue(
			mockBetterAuthUser as never,
		);
	});

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('should return error when the invite is invalid', async () => {
		vi.mocked(findInvite).mockResolvedValueOnce({ type: 'invalid' });

		const result = await signUpWithInvite({ token, password, name });

		expect(result).toEqual({
			success: false,
			error: 'Invalid or expired invite',
		});
		expect(auth.api.createUser).not.toHaveBeenCalled();
	});

	it('should return error when the invite has expired', async () => {
		vi.mocked(findInvite).mockResolvedValueOnce({
			type: 'expired',
			invite: mockInvite as never,
		});

		const result = await signUpWithInvite({ token, password, name });

		expect(result).toEqual({
			success: false,
			error: 'Invalid or expired invite',
		});
		expect(auth.api.createUser).not.toHaveBeenCalled();
	});

	it('should report nothing when the sign-up succeeds', async () => {
		await signUpWithInvite({ token, password, name });

		expect(reportError).not.toHaveBeenCalled();
	});

	it('should report when deleting the used invite fails', async () => {
		const error = new Error('Delete failed');
		vi.mocked(pendingInvites.deleteOne).mockRejectedValueOnce(error);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(true);
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('should create user, add to planner, delete invite, and return redirect URL for valid token', async () => {
		const result = await signUpWithInvite({
			token,
			password,
			name: '  Test User  ',
		});

		expect(result.success).toBe(true);
		expect(result.redirectUrl).toBe(
			`/?invite_success=true&planner=${plannerId}`,
		);
		expect(findInvite).toHaveBeenCalledWith(token);
		expect(auth.api.createUser).toHaveBeenCalledWith({
			body: {
				email,
				password,
				name: 'Test User',
				data: {
					emailVerified: true,
				},
			},
		});
		expect(addUser).toHaveBeenCalledWith({
			email,
			plannerId,
			name: 'Test User',
			accessLevel: 'write',
		});
		expect(pendingInvites.deleteOne).toHaveBeenCalledWith({ _id: inviteId });
	});

	it("should add the user with the new account's email when the invite's has capitals", async () => {
		vi.mocked(findInvite).mockResolvedValueOnce({
			type: 'valid',
			invite: { ...mockInvite, email: 'NewUser@Example.com' } as never,
		});

		await signUpWithInvite({ token, password, name });

		expect(addUser).toHaveBeenCalledWith(expect.objectContaining({ email }));
	});

	it('should default name to "New User" when not provided', async () => {
		const result = await signUpWithInvite({ token, password });

		expect(result.success).toBe(true);
		expect(auth.api.createUser).toHaveBeenCalledWith(
			expect.objectContaining({
				body: expect.objectContaining({
					name: 'New User',
				}),
			}),
		);
		expect(addUser).toHaveBeenCalledWith(
			expect.objectContaining({
				name: 'New User',
			}),
		);
	});

	it('should return error and report when Better Auth user creation fails', async () => {
		const error = new Error('Better Auth creation failed');
		vi.mocked(auth.api.createUser).mockRejectedValueOnce(error);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(false);
		expect(result.error).toBe('Better Auth creation failed');
		expect(deleteAuthUser).not.toHaveBeenCalled();
		expect(pendingInvites.deleteOne).not.toHaveBeenCalled();
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it("should return Better Auth's user error without reporting it", async () => {
		vi.mocked(auth.api.createUser).mockRejectedValueOnce(
			new APIError('BAD_REQUEST', { message: 'User already exists' }),
		);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(false);
		expect(result.error).toBe('User already exists');
		expect(reportError).not.toHaveBeenCalled();
	});

	it("should report Better Auth's server error", async () => {
		const error = new APIError('INTERNAL_SERVER_ERROR', {
			message: 'Failed to create user',
		});
		vi.mocked(auth.api.createUser).mockRejectedValueOnce(error);

		await signUpWithInvite({ token, password, name });

		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('should return error when Better Auth user creation returns empty result', async () => {
		vi.mocked(auth.api.createUser).mockResolvedValueOnce(null as never);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(false);
		expect(result.error).toBe('Failed to create user');
		expect(deleteAuthUser).not.toHaveBeenCalled();
	});

	it('should rollback Better Auth user and report when adding user to planner fails', async () => {
		const error = new Error('Database error');
		vi.mocked(addUser).mockRejectedValueOnce(error);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(false);
		expect(result.error).toBe('Database error');
		expect(deleteAuthUser).toHaveBeenCalledWith(auth, email);
		expect(pendingInvites.deleteOne).not.toHaveBeenCalled();
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('should report when the rollback fails too', async () => {
		const rollbackError = new Error('Remove failed');
		vi.mocked(addUser).mockRejectedValueOnce(new Error('Database error'));
		vi.mocked(deleteAuthUser).mockRejectedValueOnce(rollbackError);

		const result = await signUpWithInvite({ token, password, name });

		expect(result.error).toBe('Database error');
		expect(reportError).toHaveBeenCalledWith(rollbackError);
	});

	it('should rollback with generic message when addUser throws non-Error', async () => {
		vi.mocked(addUser).mockRejectedValueOnce('String error');

		const result = await signUpWithInvite({ token, password, name });

		expect(result.success).toBe(false);
		expect(result.error).toBe('Failed to add user to planner');
		expect(deleteAuthUser).toHaveBeenCalledWith(auth, email);
	});
});
