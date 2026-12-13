import type { AccessLevel } from './user.types';

// The client and the server both decide by this rule, so what's offered can't drift from what's allowed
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
