import type { SnackbarMessage } from './types';

/**
 * Whether a message stays until the user closes it or another replaces it.
 * Someone using a keyboard or a screen reader may need longer than any timer
 * to reach a button, and a failure shouldn't go before it's been read. The
 * message's type requires `onClose` on exactly those messages, so a bar can't
 * have a × with nowhere for focus to go.
 */
export const staysUntilClosed = (message: SnackbarMessage): boolean =>
	message.onClose !== undefined;
