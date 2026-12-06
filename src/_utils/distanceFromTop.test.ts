import { describe, expect, it, vi } from 'vitest';

import { distanceFromTop } from './distanceFromTop';

function elementAt(top: number): HTMLElement {
	const element = document.createElement('div');
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		top,
	} as DOMRect);
	return element;
}

describe('distanceFromTop', () => {
	it("is the item's distance below the region's top edge, less the offset", () => {
		expect(distanceFromTop(elementAt(400), elementAt(100), 12)).toBe(288);
	});

	it('is negative for an item above the offset', () => {
		expect(distanceFromTop(elementAt(105), elementAt(100), 12)).toBe(-7);
	});
});
