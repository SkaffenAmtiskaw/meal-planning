import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from 'vitest';

import { pendingInvites } from '@/_models/database/pendingInvites';

import { addPlannerMembership } from './addPlannerMembership';
import { redeemInvite } from './redeemInvite';

vi.mock(
	'@/_models/database/pendingInvites',
	async () => await import('#mocks/@/_models/database/pendingInvites'),
);
vi.mock('./addPlannerMembership', () => ({
	addPlannerMembership: vi.fn(),
}));

const now = new Date('2024-01-15T00:00:00.000Z');

describe('redeemInvite', () => {
	beforeAll(() => {
		vi.useFakeTimers();
		vi.setSystemTime(now);
	});

	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterAll(() => {
		vi.useRealTimers();
	});

	it('claims only an unexpired invite, so an expired one stays in place', async () => {
		await redeemInvite('token-1', 'user-1');

		expect(pendingInvites.findOneAndDelete).toHaveBeenCalledWith({
			token: 'token-1',
			expiresAt: { $gte: now },
		});
	});

	it('adds no membership when no invite was claimed', async () => {
		vi.mocked(pendingInvites.findOneAndDelete).mockResolvedValueOnce(null);

		const outcome = await redeemInvite('token-1', 'user-1');

		expect(outcome).toEqual({ type: 'unavailable' });
		expect(addPlannerMembership).not.toHaveBeenCalled();
	});

	it("adds the user to the invite's planner with its access level", async () => {
		vi.mocked(pendingInvites.findOneAndDelete).mockResolvedValueOnce({
			planner: 'planner-1',
			accessLevel: 'read',
		} as never);

		const outcome = await redeemInvite('token-1', 'user-1');

		expect(outcome).toEqual({ type: 'joined', plannerId: 'planner-1' });
		expect(addPlannerMembership).toHaveBeenCalledWith(
			'user-1',
			'planner-1',
			'read',
		);
	});
});
