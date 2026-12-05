import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRouter } from 'next/navigation';

import { joinWithInvite } from '@/_actions/sharing';

import { JoinInviteForm } from './JoinInviteForm';

const mockPush = vi.fn();

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));
vi.mock(
	'@/_actions/sharing',
	async () => await import('#mocks/@/_actions/sharing'),
);
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('../../_components/AuthLayout', () => ({
	AuthLayoutAlert: vi.fn(({ children }) => (
		<div data-testid="join-error">{children}</div>
	)),
	AuthLayoutSubmitButton: vi.fn(({ children }) => (
		<button type="submit">{children}</button>
	)),
}));

describe('JoinInviteForm', () => {
	beforeAll(() => {
		const defaultRouter = vi.mocked(useRouter)();
		vi.mocked(useRouter).mockReturnValue({
			...defaultRouter,
			push: mockPush,
		});
	});

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("joins with the token and opens the planner's calendar", async () => {
		render(<JoinInviteForm token="token-1" name="Adam Admin" />);

		fireEvent.click(screen.getByText('Join as Adam Admin'));

		await waitFor(() => {
			expect(mockPush).toHaveBeenCalledWith(
				'/507f1f77bcf86cd799439011/calendar',
			);
		});
		expect(joinWithInvite).toHaveBeenCalledWith({ token: 'token-1' });
	});

	it('shows the error with the Join button still there when joining fails', async () => {
		vi.mocked(joinWithInvite).mockResolvedValueOnce({
			ok: false,
			error: 'This invite has already been used',
		});
		render(<JoinInviteForm token="token-1" name="Adam Admin" />);

		fireEvent.click(screen.getByText('Join as Adam Admin'));

		expect((await screen.findByTestId('join-error')).textContent).toBe(
			'This invite has already been used',
		);
		expect(screen.getByText('Join as Adam Admin')).toBeDefined();
		expect(mockPush).not.toHaveBeenCalled();
	});
});
