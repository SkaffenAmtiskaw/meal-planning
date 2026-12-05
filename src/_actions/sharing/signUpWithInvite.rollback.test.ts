/**
 * Split from signUpWithInvite.test.ts because `vi.mock` covers a whole file: that file stubs
 * `@/_auth` and `@/_auth/users`, and this test needs both real.
 */

import { expect, it, vi } from 'vitest';

import { addUser } from '@/_actions/user/addUser';

import { signUpWithInvite } from './signUpWithInvite';

import { findInvite } from './_utils/findInvite';

/**
 * Runs the rollback against a real better-auth instance, because a mocked one can't show whether
 * better-auth accepts the call: an earlier rollback passed its mocked tests while every real call failed.
 */
const db = vi.hoisted(() => ({
	user: [] as { email: string }[],
	account: [] as unknown[],
	session: [] as unknown[],
	verification: [] as unknown[],
}));

vi.mock('@/_auth', async () => {
	const { betterAuth } = await import('better-auth');
	const { memoryAdapter } = await import('better-auth/adapters/memory');
	const { admin } = await import('better-auth/plugins');
	return {
		auth: betterAuth({
			database: memoryAdapter(db),
			secret: 'test-secret-for-the-rollback-test-only',
			plugins: [admin()],
			emailAndPassword: { enabled: true },
		}),
	};
});
vi.mock(
	'@/_actions/user/addUser',
	async () => await import('#mocks/@/_actions/user/addUser'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);
vi.mock(
	'@/_models/database/pendingInvites',
	async () => await import('#mocks/@/_models/database/pendingInvites'),
);
vi.mock(
	'./_utils/findInvite',
	async () => await import('#mocks/@/_actions/sharing/_utils/findInvite'),
);

const email = 'invitee@example.com';
const input = { token: 'invite-token', password: 'securePassword123' };

it('removes the better-auth user and account when adding the user fails, so the invitee can sign up again', async () => {
	vi.mocked(findInvite).mockResolvedValue({
		status: 'valid',
		invite: {
			_id: 'invite-id',
			email,
			planner: 'planner-id',
			accessLevel: 'write',
		} as never,
	});
	vi.mocked(addUser).mockRejectedValueOnce(new Error('Database error'));

	const failed = await signUpWithInvite(input);

	expect(failed).toEqual({ success: false, error: 'Database error' });
	expect(db.user).toEqual([]);
	expect(db.account).toEqual([]);

	const retried = await signUpWithInvite(input);

	expect(retried.success).toBe(true);
	expect(db.user.map((user) => user.email)).toEqual([email]);
});
