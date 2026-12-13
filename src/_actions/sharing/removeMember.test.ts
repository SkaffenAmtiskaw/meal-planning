import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import type { AccessLevel } from '@/_models/user';

import { removeMember } from './removeMember';

import { removePlannerMembership } from './_utils/removePlannerMembership';

vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);

vi.mock(
	'@/_models/database/users',
	async () => await import('#mocks/@/_models/database/users'),
);
vi.mock('./_utils/removePlannerMembership', () => ({
	removePlannerMembership: vi.fn(),
}));

describe('removeMember', () => {
	const plannerId = '507f1f77bcf86cd799439011';
	const memberEmail = 'member@example.com';
	const targetUserId = 'target-user-id';

	const targetUser = {
		_id: targetUserId,
		email: memberEmail,
		name: 'Target User',
		planners: [
			{
				planner: plannerId,
				accessLevel: 'write',
			},
		],
	};

	const authorizedAs = (accessLevel: AccessLevel) => ({
		type: 'authorized' as const,
		accessLevel,
		user: {
			_id: 'caller-user-id',
			email: 'caller@example.com',
			name: 'Caller User',
			planners: [],
		} as never,
	});

	const targetWithLevel = (accessLevel: AccessLevel) =>
		({
			...targetUser,
			planners: [{ planner: plannerId, accessLevel }],
		}) as never;

	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('removes member when caller is authorized', async () => {
		vi.mocked(users.findOne).mockResolvedValue(targetUser as never);
		vi.mocked(removePlannerMembership).mockResolvedValue({ ok: true });

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: true });
		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'admin');
		expect(users.findOne).toHaveBeenCalledWith({ email: memberEmail });
		expect(removePlannerMembership).toHaveBeenCalledWith(
			targetUserId,
			plannerId,
		);
	});

	it.each([
		{ type: 'unauthorized' as const },
		{ type: 'unauthenticated' as const },
		{ type: 'error' as const, error: new Error('Auth check failed') },
	])('returns unauthorized error when auth result is $type', async (authValue) => {
		vi.mocked(checkAuth).mockResolvedValue(authValue as never);

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: false, error: 'Unauthorized' });
		expect(users.findOne).not.toHaveBeenCalled();
		expect(removePlannerMembership).not.toHaveBeenCalled();
	});

	it('returns error when target user not found', async () => {
		vi.mocked(users.findOne).mockResolvedValue(null);

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: false, error: 'User not found' });
		expect(removePlannerMembership).not.toHaveBeenCalled();
	});

	it('returns error when target user is not a member', async () => {
		const nonMember = {
			...targetUser,
			planners: [
				{
					planner: 'other-planner-id',
					accessLevel: 'admin',
				},
			],
		};

		vi.mocked(users.findOne).mockResolvedValue(nonMember as never);

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({
			ok: false,
			error: 'User is not a member of this planner',
		});
		expect(removePlannerMembership).not.toHaveBeenCalled();
	});

	it.each([
		'owner',
		'admin',
	] as const)('refuses an %s caller removing the owner', async (callerLevel) => {
		vi.mocked(checkAuth).mockResolvedValue(authorizedAs(callerLevel));
		vi.mocked(users.findOne).mockResolvedValue(targetWithLevel('owner'));

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: false, error: 'Insufficient permissions' });
		expect(removePlannerMembership).not.toHaveBeenCalled();
	});

	it('refuses an admin removing another admin', async () => {
		vi.mocked(checkAuth).mockResolvedValue(authorizedAs('admin'));
		vi.mocked(users.findOne).mockResolvedValue(targetWithLevel('admin'));

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: false, error: 'Insufficient permissions' });
		expect(removePlannerMembership).not.toHaveBeenCalled();
	});

	it('lets the owner remove an admin', async () => {
		vi.mocked(checkAuth).mockResolvedValue(authorizedAs('owner'));
		vi.mocked(users.findOne).mockResolvedValue(targetWithLevel('admin'));
		vi.mocked(removePlannerMembership).mockResolvedValue({ ok: true });

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: true });
		expect(removePlannerMembership).toHaveBeenCalledWith(
			targetUserId,
			plannerId,
		);
	});

	it('returns a default error when removePlannerMembership fails without one', async () => {
		vi.mocked(users.findOne).mockResolvedValue(targetUser as never);
		vi.mocked(removePlannerMembership).mockResolvedValue({ ok: false });

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({ ok: false, error: 'Failed to remove member' });
	});

	it('returns error when removePlannerMembership fails', async () => {
		vi.mocked(users.findOne).mockResolvedValue(targetUser as never);
		vi.mocked(removePlannerMembership).mockResolvedValue({
			ok: false,
			error: 'Membership removal failed',
		});

		const result = await removeMember(plannerId, memberEmail);

		expect(result).toEqual({
			ok: false,
			error: 'Membership removal failed',
		});
	});
});
