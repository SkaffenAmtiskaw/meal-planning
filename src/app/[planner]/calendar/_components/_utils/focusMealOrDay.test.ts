import { describe, expect, it, vi } from 'vitest';

import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';

import { focusMealOrDay } from './focusMealOrDay';

const request = (target: MealFocusTargetKind = 'card') => ({
	target,
	mealId: 'dinner',
	date: '2026-09-25',
	fallbackDate: '2026-09-24',
});

// Lookups that find the target kinds in `targets` and the days in `days`.
const makeLookups = (
	found: { targets?: MealFocusTargetKind[]; days?: string[] } = {},
) => ({
	focusMealTarget: vi.fn(
		(kind: MealFocusTargetKind, _mealId: string) =>
			found.targets?.includes(kind) ?? false,
	),
	focusDay: vi.fn((date: string) => found.days?.includes(date) ?? false),
});

describe('focusMealOrDay', () => {
	it.each([
		'card',
		'editButton',
		'moreButton',
	] as const)("focuses the meal's %s when it's found, and stops there", (target) => {
		const lookups = makeLookups({
			targets: [target],
			days: ['2026-09-25', '2026-09-24'],
		});

		focusMealOrDay(lookups, request(target));

		expect(lookups.focusMealTarget).toHaveBeenCalledWith(target, 'dinner');
		expect(lookups.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's day when the meal's target isn't found", () => {
		const lookups = makeLookups({ days: ['2026-09-25', '2026-09-24'] });

		focusMealOrDay(lookups, request());

		expect(lookups.focusDay).toHaveBeenCalledTimes(1);
		expect(lookups.focusDay).toHaveBeenCalledWith('2026-09-25');
	});

	it("focuses the fallback day when the meal's day isn't found", () => {
		const lookups = makeLookups({ days: ['2026-09-24'] });

		focusMealOrDay(lookups, request());

		expect(lookups.focusDay).toHaveBeenLastCalledWith('2026-09-24');
	});

	it('tries each day once when none of them is found', () => {
		const lookups = makeLookups();

		focusMealOrDay(lookups, request());

		expect(lookups.focusDay).toHaveBeenCalledTimes(2);
	});
});
