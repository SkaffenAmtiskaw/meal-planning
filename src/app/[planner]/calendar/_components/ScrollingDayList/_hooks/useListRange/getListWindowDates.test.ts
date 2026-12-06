import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { getListWindowDates } from './getListWindowDates';

describe('getListWindowDates', () => {
	it('runs from two weeks before the anchor to the twentieth day after it, one day apart', () => {
		const anchor = DateTime.local(2024, 6, 15);

		const result = getListWindowDates(anchor);

		expect(result.map((day) => day.toISODate())).toEqual(
			Array.from({ length: 35 }, (_, i) =>
				DateTime.local(2024, 6, 1).plus({ days: i }).toISODate(),
			),
		);
	});

	it('starts each day at midnight', () => {
		const anchor = DateTime.local(2024, 6, 15, 8, 15, 30);

		const result = getListWindowDates(anchor);

		for (const day of result) {
			expect(day.equals(day.startOf('day'))).toBe(true);
		}
	});
});
