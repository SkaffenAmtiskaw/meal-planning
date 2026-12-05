import type { AccessLevel } from '@/_models/user';

export interface JoinWithInviteInput {
	token: string;
}

export interface JoinWithInviteResult {
	plannerId: string;
}

export type ValidateInviteTokenResult =
	| {
			type: 'valid';
			email: string;
			plannerId: string;
			plannerName: string;
	  }
	| { type: 'expired'; email: string }
	| { type: 'invalid' };

export interface DeclineInviteInput {
	inviteId: string;
}

export interface PendingInvite {
	id: string;
	email: string;
	accessLevel: AccessLevel;
	invitedAt: string;
	expiresAt: string;
}

export interface PlannerMember {
	name: string;
	email: string;
	accessLevel: AccessLevel;
}

export interface UserInvite {
	id: string;
	plannerId: string;
	plannerName: string;
	invitedBy: string;
	accessLevel: AccessLevel;
	invitedAt: string;
	expiresAt: string;
	token: string;
}
