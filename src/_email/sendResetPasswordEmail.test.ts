import { describe, expect, test, vi } from 'vitest';

import { makeRefusedSend } from '#builders/resend';
import { mockSend, resendConstructor } from '#mocks/resend';
import { reportError } from '@/_reporting/reportError';

import { sendResetPasswordEmail } from './sendResetPasswordEmail';

vi.mock('resend', async () => await import('#mocks/resend'));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('send reset password email', () => {
	test('initialize resend with the API key from environment variables', () => {
		expect(resendConstructor).toHaveBeenCalledWith('mock-resend-api-key');
	});

	test('should accept a user and a return url', async () => {
		const MOCK_TO_EMAIL = 'foo@bar.com';
		const MOCK_URL = 'https://foo.com/reset';

		await sendResetPasswordEmail({
			user: { email: MOCK_TO_EMAIL },
			url: MOCK_URL,
		});

		expect(mockSend).toHaveBeenCalledWith(
			expect.objectContaining({
				from: 'from@example.com',
				to: MOCK_TO_EMAIL,
				html: expect.stringContaining(MOCK_URL),
			}),
		);
	});

	test('rejects with a ResendError when Resend refuses the send, and leaves reporting to its caller', async () => {
		vi.mocked(reportError).mockClear();
		mockSend.mockResolvedValueOnce(makeRefusedSend());

		await expect(
			sendResetPasswordEmail({
				user: { email: 'foo@bar.com' },
				url: 'https://foo.com/reset',
			}),
		).rejects.toMatchObject({
			name: 'ResendError',
			message: 'invalid_api_key: API key is invalid',
		});

		expect(reportError).not.toHaveBeenCalled();
	});
});
