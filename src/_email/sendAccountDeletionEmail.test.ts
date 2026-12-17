import { describe, expect, test, vi } from 'vitest';

import { makeRefusedSend } from '#builders/resend';
import { mockSend, resendConstructor } from '#mocks/resend';
import { reportError } from '@/_reporting/reportError';

import { sendAccountDeletionEmail } from './sendAccountDeletionEmail';

vi.mock('resend', async () => await import('#mocks/resend'));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('sendAccountDeletionEmail', () => {
	test('initializes Resend with the API key', () => {
		expect(resendConstructor).toHaveBeenCalledWith('mock-resend-api-key');
	});

	test('sends deletion confirmation to the user email', async () => {
		await sendAccountDeletionEmail({ email: 'user@example.com' });

		expect(mockSend).toHaveBeenCalledWith(
			expect.objectContaining({
				from: 'from@example.com',
				to: 'user@example.com',
			}),
		);
	});

	test('rejects with a ResendError when Resend refuses the send, and leaves reporting to its caller', async () => {
		vi.mocked(reportError).mockClear();
		mockSend.mockResolvedValueOnce(makeRefusedSend());

		await expect(
			sendAccountDeletionEmail({ email: 'user@example.com' }),
		).rejects.toMatchObject({
			name: 'ResendError',
			message: 'invalid_api_key: API key is invalid',
		});

		expect(reportError).not.toHaveBeenCalled();
	});
});
