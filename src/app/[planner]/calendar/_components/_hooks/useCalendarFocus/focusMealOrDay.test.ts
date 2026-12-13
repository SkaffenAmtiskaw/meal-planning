import { describe, expect, it, vi } from 'vitest';

import { focusMealOrDay } from './focusMealOrDay';
import type { MealFocusTargetKind } from './types';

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

		expect(focusMealOrDay(lookups, request(target))).toBe(true);
		expect(lookups.focusMealTarget).toHaveBeenCalledWith(target, 'dinner');
		expect(lookups.focusDay).not.toHaveBeenCalled();
	});

	it("focuses the meal's day when the meal's target isn't found", () => {
		const lookups = makeLookups({ days: ['2026-09-25', '2026-09-24'] });

		expect(focusMealOrDay(lookups, request())).toBe(true);
		expect(lookups.focusDay).toHaveBeenCalledTimes(1);
		expect(lookups.focusDay).toHaveBeenCalledWith('2026-09-25');
	});

	it("focuses the fallback day when the meal's day isn't found", () => {
		const lookups = makeLookups({ days: ['2026-09-24'] });

		expect(focusMealOrDay(lookups, request())).toBe(true);
		expect(lookups.focusDay).toHaveBeenLastCalledWith('2026-09-24');
	});

	it('reports nothing focused when none of them is found', () => {
		const lookups = makeLookups();

		expect(focusMealOrDay(lookups, request())).toBe(false);
		expect(lookups.focusDay).toHaveBeenCalledTimes(2);
	});
});
