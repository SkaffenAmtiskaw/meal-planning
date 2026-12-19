'use client';

import { client } from '@/_auth/client';
import { useAsyncButton } from '@/_hooks';

export const useSendVerificationEmail = () => {
	const { loading, error, run } = useAsyncButton();

	const send = async (email: string) => {
		let sent = false;
		await run(async () => {
			const result = await client.sendVerificationEmail({
				email,
				callbackURL: '/verify-email',
			});
			if (result.error) {
				throw new Error(
					result.error.message ??
						'Could not resend verification email. Please try again.',
				);
			}
			sent = true;
		});
		return sent;
	};

	return { send, loading, error };
};
