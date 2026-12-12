import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { isInListWindow } from './isInListWindow';

// The window around June 15 runs from June 1 to July 5.
const anchor = DateTime.local(2024, 6, 15);

describe('isInListWindow', () => {
	it.each([
		['the first day', DateTime.local(2024, 6, 1)],
		['the last day, late in the day', DateTime.local(2024, 7, 5, 23, 30)],
	])('counts %s of the window as inside it', (_, day) => {
		expect(isInListWindow(day, anchor)).toBe(true);
	});

	it.each([
		['the day before the window', DateTime.local(2024, 5, 31, 23, 30)],
		['the day after the window', DateTime.local(2024, 7, 6)],
	])('counts %s as outside it', (_, day) => {
		expect(isInListWindow(day, anchor)).toBe(false);
	});
});
