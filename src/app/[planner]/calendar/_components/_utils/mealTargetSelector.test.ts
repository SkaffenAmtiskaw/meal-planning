import { describe, expect, it } from 'vitest';

import { mealTargetSelector } from './mealTargetSelector';

describe('mealTargetSelector', () => {
	it.each([
		['card', '[data-meal-card="meal-1"]'],
		['editButton', '[data-edit-meal-button="meal-1"]'],
		['moreButton', '[data-more-meal-button="meal-1"]'],
	] as const)("selects the meal's %s by its marker", (kind, selector) => {
		expect(mealTargetSelector(kind, 'meal-1')).toBe(selector);
	});
});
