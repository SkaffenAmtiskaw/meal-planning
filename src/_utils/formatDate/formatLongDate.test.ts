import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { formatLongDate } from './formatLongDate';

const today = DateTime.local(2026, 11, 27);

describe('formatLongDate', () => {
	it("leaves out the year for a date in today's year", () => {
		expect(formatLongDate('2026-09-24', today)).toBe('Thursday, September 24');
	});

	it('adds the year for a date next year', () => {
		expect(formatLongDate('2027-01-08', today)).toBe('Friday, January 8, 2027');
	});

	it('adds the year for a date last year', () => {
		expect(formatLongDate('2025-12-31', today)).toBe(
			'Wednesday, December 31, 2025',
		);
	});
});
