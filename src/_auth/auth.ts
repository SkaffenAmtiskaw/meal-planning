import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { nextCookies } from 'better-auth/next-js';
import { admin, oneTap } from 'better-auth/plugins';

import { sendResetPasswordEmail, sendVerificationEmail } from '@/_email';
import { rawDatabase } from '@/_models/database/connection';
import { env } from '@/env';

import { emailStatus } from './emailStatus';
import { reportAuthFailures } from './reportAuthFailures';

export const auth = betterAuth({
	database: mongodbAdapter(rawDatabase),
	/**
	 * A session lasts 30 days from when it was last extended, and is extended at most once a day while the member
	 * uses the app. Two settings make that work, and the session ends 30 days after sign-in without either one:
	 * - nextCookies() lets a server action write the extended session's cookies, which Next.js drops otherwise. It
	 *   goes last, so it sees the cookies every other plugin sets.
	 * - The cookie cache stays short. better-auth answers from the cache without reading the session, so it extends
	 *   the session only once the cache has run out. The cache is also how long a session ended on the server, such
	 *   as by a password reset, keeps working in another browser.
	 */
	plugins: [oneTap(), admin(), emailStatus(), nextCookies()],
	// Each Vercel instance has its own memory, so counts kept there would let a visitor past a limit by reaching several.
	rateLimit: { storage: 'database' },
	session: {
		expiresIn: 60 * 60 * 24 * 30,
		updateAge: 60 * 60 * 24,
		cookieCache: {
			enabled: true,
			maxAge: 5 * 60,
		},
	},
	socialProviders: {
		google: {
			clientId: env.GOOGLE_CLIENT_ID,
			clientSecret: env.GOOGLE_CLIENT_SECRET,
		},
	},
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: true,
		sendResetPassword: reportAuthFailures(sendResetPasswordEmail),
	},
	emailVerification: {
		/**
		 * better-auth hides a failed sign-up send from the browser, so the browser asks for the email itself after
		 * sign-up. It's set rather than left out, because it defaults to `requireEmailVerification`.
		 */
		sendOnSignUp: false,
		autoSignInAfterVerification: true,
		sendVerificationEmail: reportAuthFailures(sendVerificationEmail),
	},
});
