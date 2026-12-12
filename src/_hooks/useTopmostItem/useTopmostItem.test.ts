import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTopmostItem } from './useTopmostItem';

const REGION_TOP = 100;

function createRegion(): HTMLDivElement {
	const region = document.createElement('div');
	vi.spyOn(region, 'getBoundingClientRect').mockReturnValue({
		top: REGION_TOP,
	} as DOMRect);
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

function scrollRegion(region: HTMLElement, scrollTop: number): void {
	region.scrollTop = scrollTop;
	act(() => {
		region.dispatchEvent(new Event('scroll'));
	});
}

function waitForPause(): void {
	act(() => {
		vi.advanceTimersByTime(150);
	});
}

function setUp(
	offsets: Record<string, number>,
	options: { offset?: number } = {},
) {
	const region = createRegion();
	const items = {
		current: new Map(
			Object.entries(offsets).map(([key, offset]) => [
				key,
				createItem(region, offset),
			]),
		),
	};
	const regionRef = { current: region };
	const onChange = vi.fn();
	const hook = renderHook(() =>
		useTopmostItem<string>(regionRef, items, {
			...options,
			onChange,
		}),
	);
	return { region, onChange, hook };
}

describe('useTopmostItem', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('is reported once scrolling pauses', () => {
		const { region, onChange } = setUp({ a: 0, b: 300, c: 600 });

		scrollRegion(region, 350);
		act(() => {
			vi.advanceTimersByTime(149);
		});
		expect(onChange).not.toHaveBeenCalled();
		waitForPause();

		expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
	});

	it('is reported once for a scroll that keeps going', () => {
		const { region, onChange } = setUp({ a: 0, b: 300, c: 600 });

		scrollRegion(region, 100);
		act(() => {
			vi.advanceTimersByTime(100);
		});
		scrollRegion(region, 650);
		waitForPause();

		expect(onChange).toHaveBeenCalledExactlyOnceWith('c');
	});

	it('counts an item scrolled to the offset as the topmost', () => {
		const { region, onChange } = setUp({ a: 0, b: 300 }, { offset: 12 });

		scrollRegion(region, 288);
		waitForPause();

		expect(onChange).toHaveBeenCalledWith('b');
	});

	it('counts an item up to a pixel below the offset as the topmost, since browsers round the scroll position', () => {
		const { region, onChange } = setUp(
			{ a: 1255.016, b: 1555.016 },
			{ offset: 12 },
		);

		scrollRegion(region, 1543);
		waitForPause();

		expect(onChange).toHaveBeenCalledWith('b');
	});

	it('goes by where items sit, not the order they were attached in', () => {
		const { region, onChange } = setUp({ c: 600, b: 300, a: 0 });

		scrollRegion(region, 350);
		waitForPause();

		expect(onChange).toHaveBeenCalledWith('b');
	});

	it('is the first item when every item is below the offset', () => {
		const { region, onChange } = setUp({ a: 8, b: 300 }, { offset: 0 });

		scrollRegion(region, 0);
		waitForPause();

		expect(onChange).toHaveBeenCalledWith('a');
	});

	it('is not reported again while it stays the same', () => {
		const { region, onChange } = setUp({ a: 0, b: 300 });

		scrollRegion(region, 320);
		waitForPause();
		scrollRegion(region, 340);
		waitForPause();

		expect(onChange).toHaveBeenCalledOnce();
	});

	it('is not reported when there are no items', () => {
		const { region, onChange } = setUp({});

		scrollRegion(region, 100);
		waitForPause();

		expect(onChange).not.toHaveBeenCalled();
	});

	it('reports to the latest onChange', () => {
		const region = createRegion();
		const items = { current: new Map([['a', createItem(region, 0)]]) };
		const first = vi.fn();
		const latest = vi.fn();
		const regionRef = { current: region };
		const { rerender } = renderHook(
			({ onChange }) => useTopmostItem<string>(regionRef, items, { onChange }),
			{ initialProps: { onChange: first } },
		);
		rerender({ onChange: latest });

		scrollRegion(region, 0);
		waitForPause();

		expect(latest).toHaveBeenCalledWith('a');
		expect(first).not.toHaveBeenCalled();
	});

	it('is not reported after unmount', () => {
		const { region, hook, onChange } = setUp({ a: 0, b: 300 });

		scrollRegion(region, 320);
		hook.unmount();
		waitForPause();
		scrollRegion(region, 0);
		waitForPause();

		expect(onChange).not.toHaveBeenCalled();
	});

	describe('recheck', () => {
		it('reports the topmost item at once, with no scroll', () => {
			const { region, hook, onChange } = setUp({ a: 0, b: 300 });
			region.scrollTop = 320;

			act(() => {
				hook.result.current.recheck();
			});

			expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
		});

		it('does not report an item scrolling already reported', () => {
			const { region, hook, onChange } = setUp({ a: 0, b: 300 });
			scrollRegion(region, 320);
			waitForPause();

			act(() => {
				hook.result.current.recheck();
			});

			expect(onChange).toHaveBeenCalledOnce();
		});

		it('keeps scrolling from reporting the item it reported again', () => {
			const { region, hook, onChange } = setUp({ a: 0, b: 300 });
			region.scrollTop = 320;
			act(() => {
				hook.result.current.recheck();
			});

			scrollRegion(region, 340);
			waitForPause();

			expect(onChange).toHaveBeenCalledOnce();
		});
	});

	it('does nothing when the region is not attached', () => {
		const onChange = vi.fn();

		const { result } = renderHook(() =>
			useTopmostItem<string>(
				{ current: null },
				{ current: new Map() },
				{
					onChange,
				},
			),
		);
		act(() => {
			result.current.recheck();
		});

		expect(onChange).not.toHaveBeenCalled();
	});
});
