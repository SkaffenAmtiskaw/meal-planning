import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { getListWindow } from './getListWindow';

describe('getListWindow', () => {
	it('runs from two weeks before the anchor to the twentieth day after it', () => {
		const anchor = DateTime.local(2024, 6, 15);

		const { start, end } = getListWindow(anchor);

		expect(start.toISODate()).toBe('2024-06-01');
		expect(end.toISODate()).toBe('2024-07-05');
	});

	it('starts both ends at midnight', () => {
		const anchor = DateTime.local(2024, 6, 15, 8, 15, 30);

		const { start, end } = getListWindow(anchor);

		expect(start.equals(start.startOf('day'))).toBe(true);
		expect(end.equals(end.startOf('day'))).toBe(true);
	});
});
