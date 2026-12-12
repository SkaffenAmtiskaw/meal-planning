'use client';

import { client } from '@/_auth/client';

/**
 * Subscribing to the session is what keeps an active member signed in. better-auth checks the
 * session through its own route on every page load and when the tab regains focus, and with the
 * 5-minute cookie cache, that check extends the session.
 */
export const useSessionRefresh = () => {
	client.useSession();
};
