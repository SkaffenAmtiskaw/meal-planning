import type { SnackbarMessage } from './types';

/**
 * Whether a message stays until the user closes it or another replaces it.
 * Someone using a keyboard or a screen reader may need longer than any timer
 * to reach a button, and a failure shouldn't go before it's been read.
 */
export const staysUntilClosed = (message: SnackbarMessage): boolean =>
	message.action !== undefined || message.tone === 'failure';
