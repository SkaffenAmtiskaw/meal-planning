'use server';

import { auth } from '@/_auth';
import { getAuthUserEmailStatus } from '@/_auth/users';

export const checkEmailStatus = async (email: string) =>
	await getAuthUserEmailStatus(auth, email);
