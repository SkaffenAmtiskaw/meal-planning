import type { BetterAuthClientPlugin } from 'better-auth/client';

import type { emailStatus } from './emailStatus';

/**
 * Gives the browser's auth client `checkEmailStatus`. It's apart from the server plugin, and imports only its type,
 * because the plugin's code reads better-auth's data and can't go to the browser.
 */
export const emailStatusClient = () =>
	({
		id: 'email-status',
		$InferServerPlugin: {} as ReturnType<typeof emailStatus>,
	}) satisfies BetterAuthClientPlugin;
