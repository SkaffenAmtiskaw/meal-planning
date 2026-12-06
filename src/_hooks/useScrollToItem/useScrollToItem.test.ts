import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RefCallback } from 'react';

import { useScrollToItem } from './useScrollToItem';

const REGION_TOP = 100;

const REGION_HEIGHT = 400;
const CONTENT_HEIGHT = 1000;

// A scroll region that, like a browser, rounds a scroll position down to a whole pixel.
function createRegion(): HTMLDivElement {
	const region = document.createElement('div');
	Object.defineProperty(region, 'clientHeight', { value: REGION_HEIGHT });
	Object.defineProperty(region, 'scrollHeight', { value: CONTENT_HEIGHT });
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

			hook.result.current.scrollTo('b', 'smooth');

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

		it('stays put for an item that was never attached', () => {
			const { region, hook } = setUp({ a: 0 });

			hook.result.current.scrollTo('z', 'smooth');

			expect(region.scrollTo).not.toHaveBeenCalled();
		});

		it('forgets an item once it is detached', () => {
			const { region, hook, cleanups } = setUp({ a: 0, b: 300 });

			(cleanups.get('b') as () => void)();
			hook.result.current.scrollTo('b');

			expect(region.scrollTo).not.toHaveBeenCalled();
		});
	});

	describe('canScrollTo', () => {
		it('says yes when the region has room below to bring the item to the top', () => {
			const { hook } = setUp({ a: 0, b: 600 });

			expect(hook.result.current.canScrollTo('b')).toBe(true);
		});

		it('says no for an item too near the end of the content to reach the top', () => {
			const { hook } = setUp({ a: 0, b: 700 });

			expect(hook.result.current.canScrollTo('b')).toBe(false);
		});

		it('allows for the gap left above the item', () => {
			const { hook } = setUp({ a: 0, b: 612 }, { offset: 12 });

			expect(hook.result.current.canScrollTo('b')).toBe(true);
		});

		it('allows for how far the region has already scrolled', () => {
			const { region, hook } = setUp({ a: 0, b: 600 });
			region.scrollTop = 500;

			expect(hook.result.current.canScrollTo('b')).toBe(true);
		});

		it('allows a pixel for the browser rounding the scroll position', () => {
			const { hook } = setUp({ a: 0, b: 600.5 });

			expect(hook.result.current.canScrollTo('b')).toBe(true);
		});

		it('says no for an item that was never attached', () => {
			const { hook } = setUp({ a: 0 });

			expect(hook.result.current.canScrollTo('z')).toBe(false);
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
		hook.result.current.scrollTo('a');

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

		hook.result.current.scrollTo('b');

		expect(region.scrollTo).toHaveBeenCalled();
		expect(hook.result.current.itemRef('b')).toBe(newRef);
	});

	it('does nothing when the region is not attached', () => {
		const { result } = renderHook(() =>
			useScrollToItem<string>({ current: null }),
		);
		(result.current.itemRef('a') as RefCallback<HTMLElement>)(
			document.createElement('div'),
		);

		expect(() => result.current.scrollTo('a')).not.toThrow();
		expect(result.current.canScrollTo('a')).toBe(false);
	});
});
