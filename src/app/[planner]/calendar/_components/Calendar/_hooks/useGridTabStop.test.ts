import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

import { useGridTabStop } from './useGridTabStop';

vi.mock(
	'#calendar/_hooks/useCalendarFocus',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarFocus'),
);

// What the hook registers with the page's calendar focus.
const gridFocus = () => {
	const grid = vi.mocked(useRegisterCalendarFocus).mock.lastCall?.[0];
	if (!grid) throw new Error('The grid did not register.');
	return grid;
};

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

		expect(result.current.stop).toBeNull();
		expect(result.current.dayTabIndex(0)).toBe(-1);
	});

	it('starts the tab stop on the initial day', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 1 }),
		);

		expect(result.current.dayTabIndex(1)).toBe(0);
		expect(result.current.dayTabIndex(0)).toBe(-1);
	});

	it('makes the meal card the tab stop instead of its day', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 1 }),
		);

		act(() => {
			result.current.moveTo({ dayIndex: 1, mealId: 'b' }, { focus: false });
		});

		expect(result.current.dayTabIndex(1)).toBe(-1);
		expect(result.current.mealProps(1, 'b').tabIndex).toBe(0);
		expect(result.current.mealProps(1, 'a').tabIndex).toBe(-1);
	});

	it('moves focus to the new stop after the render when asked', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		const card = attached();
		result.current.dayRef(2)(day);
		result.current.mealProps(1, 'a').ref(card);

		act(() => {
			result.current.moveTo({ dayIndex: 2 }, { focus: true });
		});
		expect(document.activeElement).toBe(day);

		act(() => {
			result.current.moveTo({ dayIndex: 1, mealId: 'a' }, { focus: true });
		});
		expect(document.activeElement).toBe(card);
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

	it("lists a day's drawn meal cards in document order", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const first = attached();
		const second = attached();
		const third = attached();
		const otherDay = attached();
		// Partly out of order, as a card put back among others mounts after them.
		result.current.mealProps(1, 'second').ref(second);
		result.current.mealProps(1, 'third').ref(third);
		result.current.mealProps(2, 'other').ref(otherDay);
		result.current.mealProps(1, 'first').ref(first);

		expect(result.current.drawnMealIds(1)).toEqual([
			'first',
			'second',
			'third',
		]);
	});

	it('forgets a meal card once it is no longer drawn', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		result.current.mealProps(1, 'a').ref(attached());
		result.current.mealProps(1, 'b').ref(attached());

		result.current.mealProps(1, 'a').ref(null);

		expect(result.current.drawnMealIds(1)).toEqual(['b']);
	});

	it('starts over on the initial day when the days change', () => {
		const { result, rerender } = renderHook(
			({ days }) => useGridTabStop({ days, initialFocusIndex: 0 }),
			{ initialProps: { days } },
		);
		act(() => {
			result.current.moveTo({ dayIndex: 2, mealId: 'a' }, { focus: false });
		});

		rerender({ days: [...days] });

		expect(result.current.stop).toEqual({ dayIndex: 0 });
	});

	it("focuses a meal's drawn card when asked from outside the grid", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const card = attached();
		result.current.mealProps(1, 'a').ref(card);

		let found = false;
		act(() => {
			found = gridFocus().focusMealTarget('card', 'a');
		});

		expect(found).toBe(true);
		expect(result.current.stop).toEqual({ dayIndex: 1, mealId: 'a' });
		expect(document.activeElement).toBe(card);
	});

	it("reports a meal whose card isn't drawn as not found", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);

		expect(gridFocus().focusMealTarget('card', 'a')).toBe(false);
		expect(result.current.stop).toEqual({ dayIndex: 0 });
	});

	it.each([
		'editButton',
		'moreButton',
	] as const)("reports a meal's %s as not found, since the grids draw only its card", (kind) => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		result.current.mealProps(1, 'a').ref(attached());

		expect(gridFocus().focusMealTarget(kind, 'a')).toBe(false);
		expect(result.current.stop).toEqual({ dayIndex: 0 });
	});

	it('focuses a day on screen when asked from outside the grid', () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);
		const day = attached();
		result.current.dayRef(2)(day);

		let found = false;
		act(() => {
			found = gridFocus().focusDay('2025-09-03');
		});

		expect(found).toBe(true);
		expect(document.activeElement).toBe(day);
	});

	it("reports a day that isn't on screen as not found", () => {
		const { result } = renderHook(() =>
			useGridTabStop({ days, initialFocusIndex: 0 }),
		);

		expect(gridFocus().focusDay('2025-10-01')).toBe(false);
		expect(result.current.stop).toEqual({ dayIndex: 0 });
	});

	it('starts over when the initial day changes', () => {
		const { result, rerender } = renderHook(
			({ initialFocusIndex }) => useGridTabStop({ days, initialFocusIndex }),
			{ initialProps: { initialFocusIndex: 0 } },
		);

		rerender({ initialFocusIndex: 2 });

		expect(result.current.stop).toEqual({ dayIndex: 2 });
	});
});
