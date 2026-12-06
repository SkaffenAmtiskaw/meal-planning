import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RefCallback } from 'react';

import { useScrollToItem } from './useScrollToItem';

const REGION_TOP = 100;

// A scroll region that, like a browser, rounds a scroll position down to a whole pixel.
function createRegion(): HTMLDivElement {
	const region = document.createElement('div');
	vi.spyOn(region, 'getBoundingClientRect').mockReturnValue({
		top: REGION_TOP,
	} as DOMRect);
	region.scrollTo = vi.fn((options?: ScrollToOptions | number) => {
		region.scrollTop = Math.floor((options as ScrollToOptions).top ?? 0);
	}) as typeof region.scrollTo;
	return region;
}

// An item at the given offset from the top of the region's content.
function createItem(region: HTMLElement, offset: number): HTMLElement {
	const item = document.createElement('div');
	vi.spyOn(item, 'getBoundingClientRect').mockImplementation(
		() => ({ top: REGION_TOP + offset - region.scrollTop }) as DOMRect,
	);
	return item;
}

function setUp(
	offsets: Record<string, number>,
	options: { offset?: number } = {},
) {
	const region = createRegion();
	const hook = renderHook(() =>
		useScrollToItem<string>({ current: region }, options),
	);
	const elements = new Map<string, HTMLElement>();
	const cleanups = new Map<string, unknown>();
	for (const [key, offset] of Object.entries(offsets)) {
		const ref = hook.result.current.itemRef(key) as RefCallback<HTMLElement>;
		const element = createItem(region, offset);
		elements.set(key, element);
		cleanups.set(key, ref(element));
	}
	return { region, hook, elements, cleanups };
}

describe('useScrollToItem', () => {
	describe('scrollTo', () => {
		it('scrolls the item to the offset below the top of the region', () => {
			const { region, hook } = setUp({ a: 0, b: 300 }, { offset: 12 });

			const found = hook.result.current.scrollTo('b', 'smooth');

			expect(found).toBe(true);
			expect(region.scrollTo).toHaveBeenCalledWith({
				top: 288,
				behavior: 'smooth',
			});
		});

		it('allows for how far the region has already scrolled', () => {
			const { region, hook } = setUp({ a: 0, b: 300 });
			region.scrollTop = 500;

			hook.result.current.scrollTo('b');

			expect(region.scrollTo).toHaveBeenCalledWith({
				top: 300,
				behavior: undefined,
			});
		});

		it('reports that an item that was never attached is missing, and stays put', () => {
			const { region, hook } = setUp({ a: 0 });

			const found = hook.result.current.scrollTo('z', 'smooth');

			expect(found).toBe(false);
			expect(region.scrollTo).not.toHaveBeenCalled();
		});

		it('forgets an item once it is detached', () => {
			const { region, hook, cleanups } = setUp({ a: 0, b: 300 });

			(cleanups.get('b') as () => void)();

			expect(hook.result.current.scrollTo('b')).toBe(false);
			expect(region.scrollTo).not.toHaveBeenCalled();
		});
	});

	it('shares the attached elements by key', () => {
		const { hook, elements, cleanups } = setUp({ a: 0, b: 300 });

		(cleanups.get('a') as () => void)();

		expect(hook.result.current.items.current).toEqual(
			new Map([['b', elements.get('b')]]),
		);
	});

	it('ignores a ref called with no element', () => {
		const { region, hook } = setUp({});

		(hook.result.current.itemRef('a') as RefCallback<HTMLElement>)(null);

		expect(hook.result.current.scrollTo('a')).toBe(false);
		expect(region.scrollTo).not.toHaveBeenCalled();
	});

	it('gives the same ref for a key on every render', () => {
		const { hook } = setUp({});
		const first = hook.result.current.itemRef('a');

		hook.rerender();

		expect(hook.result.current.itemRef('a')).toBe(first);
	});

	it("lets go of an item's ref once the item is detached", () => {
		const { hook, cleanups } = setUp({ a: 0 });
		const first = hook.result.current.itemRef('a');

		(cleanups.get('a') as () => void)();

		expect(hook.result.current.itemRef('a')).not.toBe(first);
	});

	it("keeps an item's new element when its old ref detaches after the new one attaches", () => {
		const { region, hook, cleanups } = setUp({ a: 0, b: 300 });
		(cleanups.get('b') as () => void)();
		const newRef = hook.result.current.itemRef('b') as RefCallback<HTMLElement>;

		newRef(createItem(region, 300));
		(cleanups.get('b') as () => void)();

		expect(hook.result.current.scrollTo('b')).toBe(true);
		expect(hook.result.current.itemRef('b')).toBe(newRef);
	});

	it('does nothing when the region is not attached', () => {
		const { result } = renderHook(() =>
			useScrollToItem<string>({ current: null }),
		);
		(result.current.itemRef('a') as RefCallback<HTMLElement>)(
			document.createElement('div'),
		);

		expect(result.current.scrollTo('a')).toBe(false);
	});
});
