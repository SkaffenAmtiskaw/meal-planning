import { DateTime } from 'luxon';

export const isInviteExpired = (expiresAt: string): boolean =>
	DateTime.fromISO(expiresAt) < DateTime.now();
