'use client';

import { useEffect } from 'react';

import { client } from '@/_auth/client';

/**
 * Starts Google One Tap once on mount. Mount it only where the member is known to be signed out.
 * StrictMode's second mount in dev is stopped by better-auth's own in-progress guard.
 */
export const useOneTap = () => {
	useEffect(() => {
		void client.oneTap();
	}, []);
};
