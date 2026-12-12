import { describe, expect, it } from 'vitest';

import { elementAt } from '#test';

import { distanceFromTop } from './distanceFromTop';

describe('distanceFromTop', () => {
	it("is the item's distance below the region's top edge, less the offset", () => {
		expect(distanceFromTop(elementAt(400), elementAt(100), 12)).toBe(288);
	});

	it('is negative for an item above the offset', () => {
		expect(distanceFromTop(elementAt(105), elementAt(100), 12)).toBe(-7);
	});
});
