import { isNoSessionError } from '@/_actions/user/noSessionError';
import { reportError } from '@/_reporting/reportError';

/**
 * Reports a caught error unless it's one that's always expected, so a new expected error is
 * added here once rather than at every call site.
 */
export const reportUnexpectedError = async (error: unknown) => {
	if (isNoSessionError(error)) return;
	await reportError(error);
};
