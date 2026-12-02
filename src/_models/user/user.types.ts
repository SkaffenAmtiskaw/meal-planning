import { z } from 'zod';

import { zId } from '@/_utils/zId';
import { zNonEmptyString } from '@/_utils/zNonEmptyString';

export const ACCESS_LEVELS = ['owner', 'admin', 'write', 'read'] as const;
export type AccessLevel = (typeof ACCESS_LEVELS)[number];
export const zAccessLevel = z.enum(ACCESS_LEVELS);

export const zPlannerMembership = z.object({
	_id: zId,
	planner: zId,
	accessLevel: zAccessLevel,
});
export type PlannerMembership = z.infer<typeof zPlannerMembership>;

export const DEFAULT_USER_NAME = 'New User';

export const zUserInterface = z.object({
	_id: zId,
	email: z.string(),
	name: zNonEmptyString.default(DEFAULT_USER_NAME),
	planners: z.array(zPlannerMembership),
	pendingEmailChange: z
		.object({
			email: z.email(),
			token: z.string(),
			expiresAt: z.date(),
		})
		.optional(),
});

export type UserInterface = z.infer<typeof zUserInterface>;
/** A user before its insert, which may leave out the fields the schema gives a default. */
export type NewUser = z.input<typeof zUserInterface>;
