import type { AccessLevel } from './user.types';

// The settings screen and the member actions share this rule, so what the screen offers can't drift from what the server allows
export const canManageMember = (
	callerIsOwner: boolean,
	targetLevel: AccessLevel,
): boolean => {
	if (targetLevel === 'owner') {
		return false;
	}
	if (!callerIsOwner && targetLevel === 'admin') {
		return false;
	}
	return true;
};
