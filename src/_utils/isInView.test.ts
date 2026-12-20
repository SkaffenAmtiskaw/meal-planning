import { describe, expect, it } from 'vitest';

import { elementAt } from '#test';

import { isInView } from './isInView';

// A region from 100px to 600px, whose first 12px are the gap above its top item.
const region = () => elementAt(100, 500);

describe('isInView', () => {
	it.each([
		['sits inside the region', 300, 80],
		['is partly off the top', 50, 80],
		['is partly off the bottom', 580, 80],
		['fills the region and runs past both ends', 0, 900],
	])('is true for an item that %s', (_case, top, height) => {
		expect(isInView(elementAt(top, height), region(), 12)).toBe(true);
	});

	it.each([
		['is above the region', 0, 80],
		['ends inside the gap', 30, 80],
		// The browser rounds a scroll position to a whole pixel, so the item before the top one can end just past the gap.
		['ends less than a pixel past the gap', 30, 82.5],
		['starts at the bottom edge', 600, 80],
	])('is false for an item that %s', (_case, top, height) => {
		expect(isInView(elementAt(top, height), region(), 12)).toBe(false);
	});
});
