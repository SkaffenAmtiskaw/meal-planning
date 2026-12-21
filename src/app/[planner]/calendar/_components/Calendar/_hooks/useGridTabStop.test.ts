import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useGridTabStop } from './useGridTabStop';

const days = [
	DateTime.local(2025, 9, 1),
	DateTime.local(2025, 9, 2),
	DateTime.local(2025, 9, 3),
];

// An element in the page, so it can take focus and has a place in document order.
function attached(): HTMLElement {
	const element = document.createElement('div');
	element.tabIndex = -1;
	document.body.append(element);
	return element;
}

describe('useGridTabStop', () => {
	afterEach(() => {
		document.body.replaceChildren();
	});

	it('has no tab stop while initialFocusIndex is null', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: null }),
		);

		expect(days.map((_, index) => result.current.dayTabIndex(index))).toEqual([
			-1, -1, -1,
		]);
	});

	it('starts the tab stop on the initial day', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 1 }),
		);

		expect(result.current.dayTabIndex(1)).toBe(0);
		expect(result.current.dayTabIndex(0)).toBe(-1);
	});

	it('makes the item the tab stop instead of its day', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 1 }),
		);

		act(() => {
			result.current.moveTo({ dayIndex: 1, itemId: 'b' }, { focus: false });
		});

		expect(result.current.dayTabIndex(1)).toBe(-1);
		expect(result.current.itemProps(1, 'b').tabIndex).toBe(0);
		expect(result.current.itemProps(1, 'a').tabIndex).toBe(-1);
	});

	it('moves focus to the new stop after the render when asked', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		const card = attached();
		result.current.dayRef(2)(day);
		result.current.itemProps(1, 'a').ref(card);

		act(() => {
			result.current.moveTo({ dayIndex: 2 }, { focus: true });
		});
		expect(document.activeElement).toBe(day);

		act(() => {
			result.current.moveTo({ dayIndex: 1, itemId: 'a' }, { focus: true });
		});
		expect(document.activeElement).toBe(card);
	});

	it.each([
		['scrolls to the new stop by default', {}, false],
		['leaves the scroll alone when asked', { preventScroll: true }, true],
	])('%s as focus moves', (_case, options, preventScroll) => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		const focus = vi.spyOn(day, 'focus');
		result.current.dayRef(2)(day);

		act(() => {
			result.current.moveTo({ dayIndex: 2 }, { focus: true, ...options });
		});

		expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll });
	});

	it('moves the stop without moving focus when not asked', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		result.current.dayRef(2)(day);

		act(() => {
			result.current.moveTo({ dayIndex: 2 }, { focus: false });
		});

		expect(result.current.dayTabIndex(2)).toBe(0);
		expect(document.activeElement).not.toBe(day);
	});

	it("lists a day's drawn items in document order", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const first = attached();
		const second = attached();
		const third = attached();
		const otherDay = attached();
		// Partly out of order, as an item put back among others mounts after them.
		result.current.itemProps(1, 'second').ref(second);
		result.current.itemProps(1, 'third').ref(third);
		result.current.itemProps(2, 'other').ref(otherDay);
		result.current.itemProps(1, 'first').ref(first);

		expect(result.current.drawnItemIds(1)).toEqual([
			'first',
			'second',
			'third',
		]);
	});

	it('finds the drawn item an element belongs to', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		const card = attached();
		const linkInCard = document.createElement('a');
		card.append(linkInCard);
		result.current.dayRef(1)(day);
		result.current.itemProps(1, 'a').ref(card);

		expect(result.current.drawnItemAt(card)).toBe('a');
		expect(result.current.drawnItemAt(linkInCard)).toBe('a');
		expect(result.current.drawnItemAt(day)).toBeUndefined();
	});

	it('forgets an item once it is no longer drawn', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		result.current.itemProps(1, 'a').ref(attached());
		result.current.itemProps(1, 'b').ref(attached());

		result.current.itemProps(1, 'a').ref(null);

		expect(result.current.drawnItemIds(1)).toEqual(['b']);
	});

	it('starts over on the initial day when the days change', () => {
		const { result, rerender } = renderHook(
			({ days }) => useGridTabStop({ days, initialFocusIndex: 0 }),
			{ initialProps: { days } },
		);
		act(() => {
			result.current.moveTo({ dayIndex: 2, itemId: 'a' }, { focus: false });
		});

		rerender({ days: [...days] });

		expect(result.current.dayTabIndex(0)).toBe(0);
		expect(result.current.itemProps(2, 'a').tabIndex).toBe(-1);
	});

	it("gives the day a meal's card is drawn under", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		result.current.itemProps(1, 'a').ref(attached());

		expect(result.current.drawnMealDay('a')).toBe(1);
	});

	it("gives no day for a meal whose card isn't drawn", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);

		expect(result.current.drawnMealDay('a')).toBeUndefined();
	});

	it('starts over when the initial day changes', () => {
		const { result, rerender } = renderHook(
			({ initialFocusIndex }) => useGridTabStop({ days, initialFocusIndex }),
			{ initialProps: { initialFocusIndex: 0 } },
		);

		rerender({ initialFocusIndex: 2 });

		expect(result.current.dayTabIndex(2)).toBe(0);
		expect(result.current.dayTabIndex(0)).toBe(-1);
	});
});
