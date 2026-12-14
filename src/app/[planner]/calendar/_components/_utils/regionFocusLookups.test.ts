import { beforeEach, describe, expect, it, vi } from 'vitest';

import { focusInRegion } from '@/_utils/focusInRegion';

import { markerSelector } from './markerSelector';
import { mealTargetSelector } from './mealTargetSelector';
import { regionFocusLookups } from './regionFocusLookups';

vi.mock('@/_utils/focusInRegion', () => ({
	focusInRegion: vi.fn(() => true),
}));

vi.mock('./markerSelector', () => ({
	markerSelector: vi.fn(() => 'day selector'),
}));

vi.mock('./mealTargetSelector', () => ({
	mealTargetSelector: vi.fn(() => 'meal selector'),
}));

const region = document.createElement('div');

describe('regionFocusLookups', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("focuses the meal's target in the region by its marker, and reports what it found", () => {
		vi.mocked(focusInRegion).mockReturnValueOnce(false);

		const found = regionFocusLookups(region).focusMealTarget(
			'editButton',
			'meal-1',
		);

		expect(found).toBe(false);
		expect(mealTargetSelector).toHaveBeenCalledWith('editButton', 'meal-1');
		expect(focusInRegion).toHaveBeenCalledWith(region, 'meal selector', {});
	});

	it('focuses the day in the region by its marker', () => {
		const found = regionFocusLookups(region).focusDay('2026-12-08');

		expect(found).toBe(true);
		expect(markerSelector).toHaveBeenCalledWith('day', '2026-12-08');
		expect(focusInRegion).toHaveBeenCalledWith(region, 'day selector', {});
	});

	it('passes preventScroll on to each lookup', () => {
		const lookups = regionFocusLookups(region, { preventScroll: true });

		lookups.focusMealTarget('card', 'meal-1');
		lookups.focusDay('2026-12-08');

		expect(focusInRegion).toHaveBeenNthCalledWith(1, region, 'meal selector', {
			preventScroll: true,
		});
		expect(focusInRegion).toHaveBeenNthCalledWith(2, region, 'day selector', {
			preventScroll: true,
		});
	});
});
