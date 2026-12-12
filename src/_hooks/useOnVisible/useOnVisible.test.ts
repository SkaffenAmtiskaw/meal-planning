import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOnVisible } from './useOnVisible';

// A stand-in for the browser's IntersectionObserver, which jsdom doesn't have. A test reports a change with `report`.
class FakeObserver {
	static last: FakeObserver | undefined;
	readonly observe = vi.fn();
	readonly disconnect = vi.fn();

	constructor(
		readonly callback: IntersectionObserverCallback,
		readonly options: IntersectionObserverInit,
	) {
		FakeObserver.last = this;
	}

	report(...isIntersecting: boolean[]) {
		this.callback(
			isIntersecting.map(
				(value) => ({ isIntersecting: value }) as IntersectionObserverEntry,
			),
			this as unknown as IntersectionObserver,
		);
	}
}

const observer = () => FakeObserver.last as FakeObserver;

describe('useOnVisible', () => {
	const element = document.createElement('div');
	const root = document.createElement('div');
	const elementRef = { current: element };
	const rootRef = { current: root };

	beforeEach(() => {
		FakeObserver.last = undefined;
		vi.stubGlobal('IntersectionObserver', FakeObserver);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('watches the element against the root, grown by the margin', () => {
		renderHook(() =>
			useOnVisible(elementRef, vi.fn(), {
				rootRef,
				margin: '100%',
			}),
		);

		expect(observer().options).toEqual({ root, rootMargin: '100%' });
		expect(observer().observe).toHaveBeenCalledWith(element);
	});

	it('calls onVisible when the element comes into the area', () => {
		const onVisible = vi.fn();
		renderHook(() => useOnVisible(elementRef, onVisible, { rootRef }));

		observer().report(true);

		expect(onVisible).toHaveBeenCalledTimes(1);
	});

	it('stays quiet when the element leaves the area', () => {
		const onVisible = vi.fn();
		renderHook(() => useOnVisible(elementRef, onVisible, { rootRef }));

		observer().report(false);

		expect(onVisible).not.toHaveBeenCalled();
	});

	it('calls the latest onVisible without watching again', () => {
		const first = vi.fn();
		const latest = vi.fn();
		const { rerender } = renderHook(
			(onVisible) => useOnVisible(elementRef, onVisible, { rootRef }),
			{ initialProps: first },
		);
		const watching = observer();

		rerender(latest);
		observer().report(true);

		expect(observer()).toBe(watching);
		expect(first).not.toHaveBeenCalled();
		expect(latest).toHaveBeenCalledTimes(1);
	});

	it('stops watching once unmounted', () => {
		const { unmount } = renderHook(() =>
			useOnVisible(elementRef, vi.fn(), { rootRef }),
		);

		unmount();

		expect(observer().disconnect).toHaveBeenCalled();
	});

	it('watches nothing while the element or the root is not attached', () => {
		renderHook(() => useOnVisible({ current: null }, vi.fn(), { rootRef }));
		renderHook(() =>
			useOnVisible(elementRef, vi.fn(), { rootRef: { current: null } }),
		);

		expect(FakeObserver.last).toBeUndefined();
	});
});
