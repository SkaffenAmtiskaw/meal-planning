import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	declineInvite,
	joinWithInvite,
	type UserInvite,
} from '@/_actions/sharing';
import { getUserInvites } from '@/_actions/sharing/getUserInvites';

import { InvitesSection } from './InvitesSection';
import { InvitesSettings } from './InvitesSettings';

vi.mock(
	'@/_actions/sharing',
	async () => await import('#mocks/@/_actions/sharing'),
);
vi.mock(
	'@/_actions/sharing/getUserInvites',
	async () => await import('#mocks/@/_actions/sharing/getUserInvites'),
);
vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('./InvitesSection', () => ({
	InvitesSection: vi.fn(() => <div data-testid="invites-section" />),
}));

const mockGetUserInvites = vi.mocked(getUserInvites);

describe('InvitesSettings', () => {
	const mockInvite: UserInvite = {
		id: 'invite-1',
		plannerId: 'planner-1',
		plannerName: 'Test Planner',
		invitedBy: 'John Doe',
		accessLevel: 'write',
		invitedAt: '2024-01-01T00:00:00.000Z',
		expiresAt: '2024-12-31T23:59:59.000Z',
		token: 'token-123',
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("fetches and passes the user's invites", async () => {
		mockGetUserInvites.mockResolvedValueOnce({ invites: [mockInvite] });

		const result = await InvitesSettings({ email: 'user@example.com' });
		render(result);

		expect(mockGetUserInvites).toHaveBeenCalledTimes(1);
		expect(mockGetUserInvites).toHaveBeenCalledWith('user@example.com');
		expect(screen.getByTestId('invites-section')).toBeDefined();

		const invitesSectionProps = vi.mocked(InvitesSection).mock.calls[0][0];
		expect(invitesSectionProps.invites).toEqual([mockInvite]);
		expect(invitesSectionProps.onAccept).toBe(joinWithInvite);
		expect(invitesSectionProps.onDecline).toBe(declineInvite);
	});
});
