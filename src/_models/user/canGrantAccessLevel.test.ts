import { describe, expect, it } from 'vitest';

import { canGrantAccessLevel } from './canGrantAccessLevel';

describe('canGrantAccessLevel', () => {
	it.each([
		'admin',
		'write',
		'read',
	] as const)('lets an owner grant %s', (level) => {
		expect(canGrantAccessLevel(true, level)).toBe(true);
	});

	it('refuses an owner granting owner', () => {
		expect(canGrantAccessLevel(true, 'owner')).toBe(false);
	});

	it.each(['write', 'read'] as const)('lets an admin grant %s', (level) => {
		expect(canGrantAccessLevel(false, level)).toBe(true);
	});

	it.each([
		'owner',
		'admin',
	] as const)('refuses an admin granting %s', (level) => {
		expect(canGrantAccessLevel(false, level)).toBe(false);
	});
});
