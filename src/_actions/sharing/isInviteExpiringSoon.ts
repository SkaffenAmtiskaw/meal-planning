import { DateTime } from 'luxon';

export const isInviteExpiringSoon = (expiresAt: string): boolean => {
	const now = DateTime.now();
	const expires = DateTime.fromISO(expiresAt);
	return expires > now && expires <= now.plus({ hours: 24 });
};
