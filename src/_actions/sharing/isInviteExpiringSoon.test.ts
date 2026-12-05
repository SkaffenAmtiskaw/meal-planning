import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isInviteExpiringSoon } from './isInviteExpiringSoon';

describe('isInviteExpiringSoon', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('expires soon when it expires in exactly 24 hours', () => {
		expect(isInviteExpiringSoon('2024-01-16T12:00:00.000Z')).toBe(true);
	});

	it('does not expire soon when it expires in more than 24 hours', () => {
		expect(isInviteExpiringSoon('2024-01-16T12:00:00.001Z')).toBe(false);
	});

	it('expires soon when it expires in under an hour', () => {
		expect(isInviteExpiringSoon('2024-01-15T12:30:00.000Z')).toBe(true);
	});

	it('does not expire soon at the moment it expires', () => {
		expect(isInviteExpiringSoon('2024-01-15T12:00:00.000Z')).toBe(false);
	});

	it('does not expire soon once it has expired', () => {
		expect(isInviteExpiringSoon('2024-01-15T10:00:00.000Z')).toBe(false);
	});
});
