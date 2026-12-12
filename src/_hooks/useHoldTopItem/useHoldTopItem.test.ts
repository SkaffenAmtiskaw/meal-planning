import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { distanceFromTop } from '@/_utils/distanceFromTop';
import { findTopmostItem } from '@/_utils/findTopmostItem';

import { useHoldTopItem } from './useHoldTopItem';

vi.mock('@/_utils/findTopmostItem', () => ({
	findTopmostItem: vi.fn(),
}));

vi.mock('@/_utils/distanceFromTop', () => ({
	distanceFromTop: vi.fn(),
}));

function createRegion(scrollTop: number): HTMLDivElement {
	const region = document.createElement('div');
	region.scrollTop = scrollTop;
	region.scrollTo = vi.fn() as typeof region.scrollTo;
	return region;
}

function setUp(region: HTMLElement | null, offset?: number) {
	const day = document.createElement('li');
	const items = { current: new Map([['2026-12-01', day]]) };
	const { result } = renderHook(() =>
		useHoldTopItem<string>(
			{ current: region },
			items,
			offset === undefined ? undefined : { offset },
		),
	);
	return { hold: result.current, items, day };
}

describe('useHoldTopItem', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(findTopmostItem).mockReturnValue({
			key: '2026-12-01',
			distance: -40,
		});
	});

	it('scrolls the item at the top back to where it sat before the change', () => {
		const region = createRegion(500);
		const { hold, items, day } = setUp(region, 12);
		const putBack = hold();
		vi.mocked(distanceFromTop).mockReturnValue(1460);

		putBack();

		expect(findTopmostItem).toHaveBeenCalledWith(items.current, region, 12);
		expect(distanceFromTop).toHaveBeenCalledWith(day, region, 12);
		expect(region.scrollTo).toHaveBeenCalledWith({
			top: 2000,
			behavior: 'instant',
		});
	});

	it('measures from the top when there is no offset', () => {
		const region = createRegion(0);
		const { hold, items } = setUp(region);

		hold();

		expect(findTopmostItem).toHaveBeenCalledWith(items.current, region, 0);
	});

	it('leaves the scroll alone when the item has left the list', () => {
		const region = createRegion(500);
		const { hold, items } = setUp(region);
		const putBack = hold();
		items.current.clear();

		putBack();

		expect(region.scrollTo).not.toHaveBeenCalled();
	});

	it('leaves the scroll alone when there was no item to hold', () => {
		vi.mocked(findTopmostItem).mockReturnValue(undefined);
		const region = createRegion(500);
		const { hold } = setUp(region);

		hold()();

		expect(region.scrollTo).not.toHaveBeenCalled();
	});

	it('does nothing when the region is not attached', () => {
		const { hold } = setUp(null);

		expect(() => hold()()).not.toThrow();
		expect(findTopmostItem).not.toHaveBeenCalled();
	});
});
