import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

import { useGridFocusTargets } from './useGridFocusTargets';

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

// A tab stop whose only drawn meal card is meal 'a', on the second day.
const tabStop = () => ({
	moveTo: vi.fn(),
	drawnMealDay: vi.fn((mealId: string) => (mealId === 'a' ? 1 : undefined)),
});

describe('useGridFocusTargets', () => {
	it("moves the tab stop to a meal's drawn card, with focus", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		expect(gridFocus().focusMealTarget('card', 'a')).toBe(true);
		expect(stop.moveTo).toHaveBeenCalledWith(
			{ dayIndex: 1, mealId: 'a' },
			{ focus: true },
		);
	});

	it("reports a meal whose card isn't drawn as not found", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		expect(gridFocus().focusMealTarget('card', 'b')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});

	it.each([
		'editButton',
		'moreButton',
	] as const)("reports a meal's %s as not found, since the grids draw only its card", (kind) => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		expect(gridFocus().focusMealTarget(kind, 'a')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});

	it('moves the tab stop to a day on screen, with focus', () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		expect(gridFocus().focusDay('2025-09-03')).toBe(true);
		expect(stop.moveTo).toHaveBeenCalledWith({ dayIndex: 2 }, { focus: true });
	});

	it("reports a day that isn't on screen as not found", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		expect(gridFocus().focusDay('2025-10-01')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});
});
