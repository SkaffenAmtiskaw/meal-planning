import type { BetterAuthPlugin } from 'better-auth';
import { createAuthEndpoint } from 'better-auth/api';
import { z } from 'zod';

import { getAuthUserEmailStatus } from '@/_auth/users';

import { reportAuthFailures } from './reportAuthFailures';

const PATH = '/check-email-status';

/**
 * A better-auth plugin that tells the sign-in page whether an email has an account, and whether that account has a
 * password. It's a better-auth route rather than a server action so that better-auth's rate limiter counts it.
 * Anyone can call it signed out, so without the limit a script could test any number of addresses.
 */
export const emailStatus = () =>
	({
		id: 'email-status',
		rateLimit: [
			{ pathMatcher: (path) => path === PATH, window: 10 * 60, max: 10 },
		],
		endpoints: {
			checkEmailStatus: createAuthEndpoint(
				PATH,
				{ method: 'POST', body: z.object({ email: z.string() }) },
				async (ctx) => {
					// The app's `auth` is built from this plugin, so the lookup gets this request's context in its place.
					const status = await reportAuthFailures(getAuthUserEmailStatus)(
						{ $context: Promise.resolve(ctx.context) },
						ctx.body.email,
					);
					return ctx.json({ status });
				},
			),
		},
	}) satisfies BetterAuthPlugin;
