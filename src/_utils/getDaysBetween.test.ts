import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { getDaysBetween } from './getDaysBetween';

describe('getDaysBetween', () => {
	it('gives every day from the start to the end, both included', () => {
		const result = getDaysBetween(
			DateTime.local(2024, 6, 29),
			DateTime.local(2024, 7, 2),
		);

		expect(result.map((day) => day.toISODate())).toEqual([
			'2024-06-29',
			'2024-06-30',
			'2024-07-01',
			'2024-07-02',
		]);
	});

	it('starts each day at midnight', () => {
		const result = getDaysBetween(
			DateTime.local(2024, 6, 29, 8, 15),
			DateTime.local(2024, 7, 1, 20, 45),
		);

		expect(result).toHaveLength(3);
		for (const day of result) {
			expect(day.equals(day.startOf('day'))).toBe(true);
		}
	});

	it('gives the one day when the start and end are the same day', () => {
		const day = DateTime.local(2024, 6, 29);

		expect(getDaysBetween(day, day).map((d) => d.toISODate())).toEqual([
			'2024-06-29',
		]);
	});

	it('gives no days when the end comes before the start', () => {
		expect(
			getDaysBetween(DateTime.local(2024, 6, 29), DateTime.local(2024, 6, 28)),
		).toEqual([]);
	});
});
