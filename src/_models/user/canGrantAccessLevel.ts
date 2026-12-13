import { getAvailableAccessLevels } from './getAvailableAccessLevels';
import type { AccessLevel } from './user.types';

// Built on the levels a caller is offered, so what the server accepts can't drift from what's offered
export const canGrantAccessLevel = (
	callerIsOwner: boolean,
	level: AccessLevel,
): boolean => getAvailableAccessLevels(callerIsOwner).includes(level);
