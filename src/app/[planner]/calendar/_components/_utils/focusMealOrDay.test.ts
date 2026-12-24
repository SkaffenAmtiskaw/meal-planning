import { describe, expect, it, vi } from 'vitest';

import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';

import { focusMealOrDay } from './focusMealOrDay';

const request = (target: MealFocusTargetKind = 'card') => ({
	target,
	mealId: 'dinner',
	date: '2026-09-25',
});

const makeLookups = (targetFound: boolean) => ({
	focusMealTarget: vi.fn(
		(_kind: MealFocusTargetKind, _mealId: string) => targetFound,
	),
	focusDay: vi.fn((_date: string) => true),
});

describe('focusMealOrDay', () => {
	it.each([
		'card',
		'editButton',
		'moreButton',
	] as const)("focuses the meal's %s when it's found, and stops there", (target) => {
		const lookups = makeLookups(true);

		focusMealOrDay(lookups, request(target));

		expect(lookups.focusMealTarget).toHaveBeenCalledWith(target, 'dinner');
		expect(lookups.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's day when the meal's target isn't found", () => {
		const lookups = makeLookups(false);

		focusMealOrDay(lookups, request());

		expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2026-09-25');
	});
});
