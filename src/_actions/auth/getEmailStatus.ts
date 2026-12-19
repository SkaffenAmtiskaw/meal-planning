import 'server-only';

import { auth } from '@/_auth';
import { getAuthUserEmailStatus } from '@/_auth/users';

/**
 * Not a server action, because anyone could call one with any email and learn whether it has an
 * account.
 */
export const getEmailStatus = async (email: string) =>
	await getAuthUserEmailStatus(auth, email);
