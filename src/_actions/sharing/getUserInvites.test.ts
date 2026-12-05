import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mocks must be hoisted before imports
vi.mock(
	'@/_models/database/users',
	async () => await import('#mocks/@/_models/database/users'),
);
vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock(
	'@/_models/database/pendingInvites',
	async () => await import('#mocks/@/_models/database/pendingInvites'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

import { pendingInvites } from '@/_models/database/pendingInvites';
import { planners } from '@/_models/database/planners';
import { users } from '@/_models/database/users';
import { reportError } from '@/_reporting/reportError';

import { getUserInvites } from './getUserInvites';

const mockPendingInviteFind = vi.mocked(pendingInvites.find);
const mockPlannerFind = vi.mocked(planners.find);
const mockUserFind = vi.mocked(users.find);

// The find's cursor, sorted, resolves its documents through `toArray`
const findReturning = (toArray: () => Promise<unknown>) => {
	const sort = vi.fn(() => ({ toArray }));
	mockPendingInviteFind.mockReturnValue({ sort } as never);
	return sort;
};

const plannersFound = (found: { _id: string; name: string }[]) => {
	mockPlannerFind.mockReturnValue({ toArray: async () => found } as never);
};

const usersFound = (found: { _id: string; name: string }[]) => {
	mockUserFind.mockReturnValue({ toArray: async () => found } as never);
};

const invite = (overrides: Record<string, unknown> = {}) => ({
	_id: 'invite123',
	email: 'user@example.com',
	planner: 'planner123',
	invitedBy: 'inviter123',
	accessLevel: 'read',
	createdAt: new Date('2024-01-15T10:00:00.000Z'),
	expiresAt: new Date('2024-02-15T10:00:00.000Z'),
	token: 'token123',
	...overrides,
});

describe('getUserInvites', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('should return error when email is not provided', async () => {
		const result = await getUserInvites('');

		expect(result).toEqual({
			invites: [],
			error: 'Unauthorized',
		});
		expect(mockPendingInviteFind).not.toHaveBeenCalled();
		expect(reportError).not.toHaveBeenCalled();
	});

	it('should return empty array without looking up names when user has no pending invites', async () => {
		findReturning(async () => []);

		const result = await getUserInvites('user@example.com');

		expect(result).toEqual({
			invites: [],
		});
		expect(mockPendingInviteFind).toHaveBeenCalledWith({
			email: 'user@example.com',
		});
		expect(mockPlannerFind).not.toHaveBeenCalled();
		expect(mockUserFind).not.toHaveBeenCalled();
	});

	it('should return invites for authenticated user', async () => {
		findReturning(async () => [
			invite({
				accessLevel: 'write',
				createdAt: new Date('2024-01-01T10:00:00.000Z'),
				expiresAt: new Date('2024-02-01T10:00:00.000Z'),
				token: 'secret-token',
			}),
		]);
		plannersFound([{ _id: 'planner123', name: 'My Planner' }]);
		usersFound([{ _id: 'inviter123', name: 'John Doe' }]);

		const result = await getUserInvites('user@example.com');

		expect(result.invites).toEqual([
			{
				id: 'invite123',
				plannerId: 'planner123',
				plannerName: 'My Planner',
				invitedBy: 'John Doe',
				accessLevel: 'write',
				invitedAt: '2024-01-01T10:00:00.000Z',
				expiresAt: '2024-02-01T10:00:00.000Z',
				token: 'secret-token',
			},
		]);
	});

	it('should look up all planner and inviter names in one query each', async () => {
		findReturning(async () => [
			invite({ _id: 'invite1', planner: 'planner1', invitedBy: 'inviter1' }),
			invite({ _id: 'invite2', planner: 'planner2', invitedBy: 'inviter1' }),
			invite({ _id: 'invite3', planner: 'planner1', invitedBy: 'inviter2' }),
		]);
		plannersFound([
			{ _id: 'planner2', name: 'Planner 2' },
			{ _id: 'planner1', name: 'Planner 1' },
		]);
		usersFound([
			{ _id: 'inviter2', name: 'Inviter 2' },
			{ _id: 'inviter1', name: 'Inviter 1' },
		]);

		const result = await getUserInvites('user@example.com');

		expect(mockPlannerFind).toHaveBeenCalledOnce();
		expect(mockPlannerFind).toHaveBeenCalledWith({
			_id: { $in: ['planner1', 'planner2'] },
		});
		expect(mockUserFind).toHaveBeenCalledOnce();
		expect(mockUserFind).toHaveBeenCalledWith({
			_id: { $in: ['inviter1', 'inviter2'] },
		});
		expect(
			result.invites.map(({ plannerName, invitedBy }) => [
				plannerName,
				invitedBy,
			]),
		).toEqual([
			['Planner 1', 'Inviter 1'],
			['Planner 2', 'Inviter 1'],
			['Planner 1', 'Inviter 2'],
		]);
	});

	it('should handle missing planner gracefully', async () => {
		findReturning(async () => [invite({ planner: 'deleted-planner' })]);
		// Planner no longer exists
		plannersFound([]);
		usersFound([{ _id: 'inviter123', name: 'Jane Smith' }]);

		const result = await getUserInvites('user@example.com');

		expect(result.invites).toHaveLength(1);
		expect(result.invites[0].plannerName).toBe('Unknown Planner');
		expect(result.invites[0].invitedBy).toBe('Jane Smith');
	});

	it('should handle missing inviter gracefully', async () => {
		findReturning(async () => [invite({ invitedBy: 'deleted-user' })]);
		plannersFound([{ _id: 'planner123', name: 'My Planner' }]);
		// Inviter no longer exists
		usersFound([]);

		const result = await getUserInvites('user@example.com');

		expect(result.invites).toHaveLength(1);
		expect(result.invites[0].plannerName).toBe('My Planner');
		expect(result.invites[0].invitedBy).toBe('Unknown User');
	});

	it('should sort invites by createdAt descending', async () => {
		const sortMock = findReturning(async () => [
			invite({ _id: 'invite1', planner: 'planner1', invitedBy: 'inviter1' }),
			invite({ _id: 'invite2', planner: 'planner2', invitedBy: 'inviter2' }),
		]);
		plannersFound([]);
		usersFound([]);

		const result = await getUserInvites('user@example.com');

		expect(sortMock).toHaveBeenCalledWith({ createdAt: -1 });
		expect(result.invites.map(({ id }) => id)).toEqual(['invite1', 'invite2']);
	});

	it('should return error on database failure', async () => {
		const error = new Error('Database connection failed');
		findReturning(async () => {
			throw error;
		});

		const result = await getUserInvites('user@example.com');

		expect(result).toEqual({
			invites: [],
			error: 'Failed to fetch invites',
		});
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('should handle multiple invites with mixed missing data', async () => {
		findReturning(async () => [
			invite({ _id: 'invite1', planner: 'planner1', invitedBy: 'inviter1' }),
			invite({
				_id: 'invite2',
				planner: 'deleted-planner',
				invitedBy: 'deleted-inviter',
			}),
		]);
		plannersFound([{ _id: 'planner1', name: 'Valid Planner' }]);
		usersFound([{ _id: 'inviter1', name: 'Valid Inviter' }]);

		const result = await getUserInvites('user@example.com');

		expect(result.invites).toHaveLength(2);
		expect(result.invites[0].plannerName).toBe('Valid Planner');
		expect(result.invites[0].invitedBy).toBe('Valid Inviter');
		expect(result.invites[1].plannerName).toBe('Unknown Planner');
		expect(result.invites[1].invitedBy).toBe('Unknown User');
	});
});
