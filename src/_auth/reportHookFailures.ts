import { reportError } from '@/_reporting/reportError';

/**
 * Wraps a better-auth hook so its failures are reported. better-auth catches a hook's error and handles it
 * itself, so the error never reaches `onRequestError`. The error is rethrown, so better-auth still handles it.
 */
export const reportHookFailures =
	<Args extends unknown[]>(hook: (...args: Args) => Promise<void>) =>
	async (...args: Args) => {
		try {
			await hook(...args);
		} catch (error) {
			await reportError(error);
			throw error;
		}
	};
