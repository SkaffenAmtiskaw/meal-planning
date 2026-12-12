import { describe, expect, it, vi } from 'vitest';

import { findTopmostItem } from './findTopmostItem';

const REGION_TOP = 100;

function elementAt(top: number): HTMLElement {
	const element = document.createElement('div');
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		top,
	} as DOMRect);
	return element;
}

// Items at the given distances below the region's top edge.
function itemsAt(tops: Record<string, number>): Map<string, HTMLElement> {
	return new Map(
		Object.entries(tops).map(([key, top]) => [
			key,
			elementAt(REGION_TOP + top),
		]),
	);
}

const region = elementAt(REGION_TOP);

describe('findTopmostItem', () => {
	it('is the last item at or above the top, with its distance from it', () => {
		const items = itemsAt({ a: -350, b: -50, c: 250 });

		expect(findTopmostItem(items, region, 0)).toEqual({
			key: 'b',
			distance: -50,
		});
	});

	it('counts an item at the offset as at the top', () => {
		const items = itemsAt({ a: -288, b: 12 });

		expect(findTopmostItem(items, region, 12)).toEqual({
			key: 'b',
			distance: 0,
		});
	});

	it('counts an item up to a pixel below the offset as at the top, since browsers round the scroll position', () => {
		const items = itemsAt({ a: -287.984, b: 12.016 });

		expect(findTopmostItem(items, region, 12)?.key).toBe('b');
	});

	it('goes by where items sit, not the order they were attached in', () => {
		const items = itemsAt({ c: 250, b: -50, a: -350 });

		expect(findTopmostItem(items, region, 0)?.key).toBe('b');
	});

	it('is the item nearest the top when every item is below it', () => {
		const items = itemsAt({ b: 300, a: 8, c: 600 });

		expect(findTopmostItem(items, region, 0)).toEqual({
			key: 'a',
			distance: 8,
		});
	});

	it('is undefined when there are no items', () => {
		expect(findTopmostItem(new Map(), region, 0)).toBeUndefined();
	});
});
