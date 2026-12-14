import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { isInDaySpan } from './isInDaySpan';

const span = {
	start: DateTime.local(2027, 4, 4),
	end: DateTime.local(2027, 4, 6),
};

describe('isInDaySpan', () => {
	it.each([
		['the first day, late in the day', DateTime.local(2027, 4, 4, 18, 30)],
		['the last day, late in the day', DateTime.local(2027, 4, 6, 23, 30)],
	])('counts %s as inside the span', (_, day) => {
		expect(isInDaySpan(day, span)).toBe(true);
	});

	it.each([
		['the day before the first', DateTime.local(2027, 4, 3, 23, 30)],
		['the day after the last', DateTime.local(2027, 4, 7)],
	])('counts %s as outside the span', (_, day) => {
		expect(isInDaySpan(day, span)).toBe(false);
	});
});
