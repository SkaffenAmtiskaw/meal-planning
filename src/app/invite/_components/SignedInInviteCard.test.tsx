import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LinkButton } from '@/_components';

import { SignedInInviteCard } from './SignedInInviteCard';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_components', () => ({
	LinkButton: vi.fn(({ children }) => <a href="/">{children}</a>),
}));

vi.mock('../../_components/AuthLayout', () => ({
	AuthLayoutDivider: vi.fn(),
	AuthLayoutEmailDisplay: vi.fn(),
	AuthLayoutFormSection: vi.fn(({ children }) => <div>{children}</div>),
	AuthLayoutHeader: vi.fn(),
}));

vi.mock('./JoinInviteForm', () => ({
	JoinInviteForm: vi.fn(({ name }) => (
		<button type="submit">Join as {name}</button>
	)),
}));

vi.mock('./SignOutAndCreateButton', () => ({
	SignOutAndCreateButton: vi.fn(),
}));

const plannerId = '507f1f77bcf86cd799439011';

const renderCard = (memberOf: string[]) =>
	render(
		<SignedInInviteCard
			invitedEmail="jamie@example.com"
			plannerId={plannerId}
			plannerName="Olive's Planner"
			token="token-1"
			user={{
				_id: 'user-1',
				email: 'adam@example.com',
				name: 'Adam Admin',
				planners: memberOf.map((planner) => ({
					_id: `membership-${planner}`,
					planner,
					accessLevel: 'admin',
				})),
			}}
		/>,
	);

describe('SignedInInviteCard', () => {
	it("offers Join when the account isn't a member of the invite's planner", () => {
		renderCard(['507f1f77bcf86cd799439022']);

		expect(screen.getByText('Join as Adam Admin')).toBeDefined();
		expect(LinkButton).not.toHaveBeenCalled();
	});

	it("links to the planner's calendar when the account is already a member", () => {
		renderCard([plannerId]);

		expect(screen.queryByText('Join as Adam Admin')).toBeNull();
		expect(LinkButton).toHaveBeenCalledWith(
			expect.objectContaining({
				href: `/${plannerId}/calendar`,
				children: 'Go to planner',
			}),
			undefined,
		);
	});
});
