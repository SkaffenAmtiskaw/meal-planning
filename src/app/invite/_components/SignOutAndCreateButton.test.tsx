import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRouter } from 'next/navigation';

import { client } from '@/_auth/client';

import { SignOutAndCreateButton } from './SignOutAndCreateButton';

const mockPush = vi.fn();

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

describe('SignOutAndCreateButton', () => {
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

	it('signs out, then opens the invite page again', async () => {
		render(<SignOutAndCreateButton token="token-1" />);

		fireEvent.click(screen.getByText('Sign out and create account'));

		await waitFor(() => {
			expect(mockPush).toHaveBeenCalledWith('/invite?token=token-1');
		});
		expect(client.signOut).toHaveBeenCalledOnce();
		expect(vi.mocked(client.signOut).mock.invocationCallOrder[0]).toBeLessThan(
			mockPush.mock.invocationCallOrder[0],
		);
	});
});
