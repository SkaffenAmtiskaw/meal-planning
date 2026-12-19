import { reportError } from '@/_reporting/reportError';

/**
 * Wraps code that better-auth runs, such as a hook or a route's work, so its failures are reported. better-auth
 * catches its error and handles it itself, so the error never reaches `onRequestError`. The error is rethrown, so
 * better-auth still handles it.
 */
export const reportAuthFailures =
	<Args extends unknown[], Result>(run: (...args: Args) => Promise<Result>) =>
	async (...args: Args): Promise<Result> => {
		try {
			return await run(...args);
		} catch (error) {
			await reportError(error);
			throw error;
		}
	};
