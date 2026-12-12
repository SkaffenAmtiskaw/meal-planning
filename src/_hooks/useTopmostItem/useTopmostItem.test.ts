import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { findTopmostItem } from '@/_utils/findTopmostItem';

import { useTopmostItem } from './useTopmostItem';

vi.mock('@/_utils/findTopmostItem', () => ({
	findTopmostItem: vi.fn(),
}));

function atTop(key: string | undefined): void {
	vi.mocked(findTopmostItem).mockReturnValue(
		key === undefined ? undefined : { key, distance: 0 },
	);
}

function scrollRegion(region: HTMLElement): void {
	act(() => {
		region.dispatchEvent(new Event('scroll'));
	});
}

function waitForPause(): void {
	act(() => {
		vi.advanceTimersByTime(150);
	});
}

function setUp(options: { offset?: number } = {}) {
	const region = document.createElement('div');
	const items = { current: new Map<string, HTMLElement>() };
	const onChange = vi.fn();
	const hook = renderHook(() =>
		useTopmostItem<string>({ current: region }, items, {
			...options,
			onChange,
		}),
	);
	return { region, items, onChange, hook };
}

describe('useTopmostItem', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('is reported once scrolling pauses, searching the items below the offset', () => {
		const { region, items, onChange } = setUp({ offset: 12 });
		atTop('b');

		scrollRegion(region);
		act(() => {
			vi.advanceTimersByTime(149);
		});
		expect(onChange).not.toHaveBeenCalled();
		waitForPause();

		expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
		expect(findTopmostItem).toHaveBeenCalledWith(items.current, region, 12);
	});

	it('searches below the top when there is no offset', () => {
		const { region, items } = setUp();
		atTop('a');

		scrollRegion(region);
		waitForPause();

		expect(findTopmostItem).toHaveBeenCalledWith(items.current, region, 0);
	});

	it('is reported once for a scroll that keeps going', () => {
		const { region, onChange } = setUp();
		atTop('a');

		scrollRegion(region);
		act(() => {
			vi.advanceTimersByTime(100);
		});
		atTop('c');
		scrollRegion(region);
		waitForPause();

		expect(onChange).toHaveBeenCalledExactlyOnceWith('c');
	});

	it('is not reported again while it stays the same', () => {
		const { region, onChange } = setUp();
		atTop('b');

		scrollRegion(region);
		waitForPause();
		scrollRegion(region);
		waitForPause();

		expect(onChange).toHaveBeenCalledOnce();
	});

	it('is not reported when there are no items', () => {
		const { region, onChange } = setUp();
		atTop(undefined);

		scrollRegion(region);
		waitForPause();

		expect(onChange).not.toHaveBeenCalled();
	});

	it('reports to the latest onChange', () => {
		const region = document.createElement('div');
		const first = vi.fn();
		const latest = vi.fn();
		const { rerender } = renderHook(
			({ onChange }) =>
				useTopmostItem<string>(
					{ current: region },
					{ current: new Map() },
					{ onChange },
				),
			{ initialProps: { onChange: first } },
		);
		rerender({ onChange: latest });
		atTop('a');

		scrollRegion(region);
		waitForPause();

		expect(latest).toHaveBeenCalledWith('a');
		expect(first).not.toHaveBeenCalled();
	});

	it('is not reported after unmount', () => {
		const { region, hook, onChange } = setUp();
		atTop('b');

		scrollRegion(region);
		hook.unmount();
		waitForPause();
		scrollRegion(region);
		waitForPause();

		expect(onChange).not.toHaveBeenCalled();
	});

	describe('recheck', () => {
		it('reports the topmost item at once, with no scroll', () => {
			const { hook, onChange } = setUp();
			atTop('b');

			act(() => {
				hook.result.current.recheck();
			});

			expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
		});

		it('does not report an item scrolling already reported', () => {
			const { region, hook, onChange } = setUp();
			atTop('b');
			scrollRegion(region);
			waitForPause();

			act(() => {
				hook.result.current.recheck();
			});

			expect(onChange).toHaveBeenCalledOnce();
		});

		it('keeps scrolling from reporting the item it reported again', () => {
			const { region, hook, onChange } = setUp();
			atTop('b');
			act(() => {
				hook.result.current.recheck();
			});

			scrollRegion(region);
			waitForPause();

			expect(onChange).toHaveBeenCalledOnce();
		});
	});

	it('does nothing when the region is not attached', () => {
		const onChange = vi.fn();
		atTop('a');

		const { result } = renderHook(() =>
			useTopmostItem<string>(
				{ current: null },
				{ current: new Map() },
				{ onChange },
			),
		);
		act(() => {
			result.current.recheck();
		});

		expect(onChange).not.toHaveBeenCalled();
	});
});
