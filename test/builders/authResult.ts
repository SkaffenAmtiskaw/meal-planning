import type { AccessLevel } from '@/_models/user';

interface CallerOverrides {
	_id?: string;
	email?: string;
	name?: string;
	planners?: { planner: string; accessLevel: AccessLevel }[];
}

/** What `checkAuth` resolves when the caller passes at `accessLevel`. */
export const makeAuthorized = (
	accessLevel: AccessLevel,
	caller: CallerOverrides = {},
) => ({
	type: 'authorized' as const,
	accessLevel,
	// A user document has fields no test reads, so the plain caller stands in for it
	user: {
		_id: 'caller-user-id',
		email: 'caller@example.com',
		name: 'Caller User',
		planners: [],
		...caller,
	} as never,
});
