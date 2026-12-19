import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { client } from '@/_auth/client';

import { useSendVerificationEmail } from './useSendVerificationEmail';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

describe('useSendVerificationEmail', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('sends to the email with a link back to /verify-email, and resolves to true', async () => {
		const { result } = renderHook(() => useSendVerificationEmail());

		let sent: boolean | undefined;
		await act(async () => {
			sent = await result.current.send('user@example.com');
		});

		expect(client.sendVerificationEmail).toHaveBeenCalledWith({
			email: 'user@example.com',
			callbackURL: '/verify-email',
		});
		expect(sent).toBe(true);
		expect(result.current.error).toBeNull();
	});

	test.each([
		{
			shown: "the refusal's message",
			message: 'Too many requests. Please try again later.',
			error: 'Too many requests. Please try again later.',
		},
		{
			shown: 'a default message when the refusal has none',
			message: undefined,
			error: 'Could not resend verification email. Please try again.',
		},
	])('resolves to false on a refused send, and gives $shown', async ({
		message,
		error,
	}) => {
		vi.mocked(client.sendVerificationEmail).mockResolvedValueOnce({
			data: null,
			error: { message },
		});
		const { result } = renderHook(() => useSendVerificationEmail());

		let sent: boolean | undefined;
		await act(async () => {
			sent = await result.current.send('user@example.com');
		});

		expect(sent).toBe(false);
		expect(result.current.error).toBe(error);
	});
});
