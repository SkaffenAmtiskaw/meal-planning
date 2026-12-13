import { describe, expect, it } from 'vitest';

import { canManageMember } from './canManageMember';

describe('canManageMember', () => {
	it.each([
		true,
		false,
	])('refuses the owner as the target when callerIsOwner is %s', (callerIsOwner) => {
		expect(canManageMember(callerIsOwner, 'owner')).toBe(false);
	});

	it('lets the owner manage an admin', () => {
		expect(canManageMember(true, 'admin')).toBe(true);
	});

	it('refuses an admin managing another admin', () => {
		expect(canManageMember(false, 'admin')).toBe(false);
	});

	it.each([
		{ callerIsOwner: true, targetLevel: 'write' },
		{ callerIsOwner: true, targetLevel: 'read' },
		{ callerIsOwner: false, targetLevel: 'write' },
		{ callerIsOwner: false, targetLevel: 'read' },
	] as const)('lets callerIsOwner $callerIsOwner manage a $targetLevel member', ({
		callerIsOwner,
		targetLevel,
	}) => {
		expect(canManageMember(callerIsOwner, targetLevel)).toBe(true);
	});
});
