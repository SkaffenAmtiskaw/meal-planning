import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isInviteExpired } from './isInviteExpired';

describe('isInviteExpired', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('is expired once expiresAt is past', () => {
		expect(isInviteExpired('2024-01-15T11:59:59.999Z')).toBe(true);
	});

	it('is not expired at the moment it expires', () => {
		expect(isInviteExpired('2024-01-15T12:00:00.000Z')).toBe(false);
	});

	it('is not expired while expiresAt is still ahead', () => {
		expect(isInviteExpired('2024-01-16T12:00:00.000Z')).toBe(false);
	});
});
