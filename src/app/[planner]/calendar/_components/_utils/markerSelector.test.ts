import { describe, expect, it } from 'vitest';

import { FOCUS_MARKERS } from './focusMarkers';
import { markerSelector } from './markerSelector';

describe('markerSelector', () => {
	it.each([
		['mealCard', 'meal-1', '[data-meal-card="meal-1"]'],
		['editMealButton', 'meal-1', '[data-edit-meal-button="meal-1"]'],
		['moreMealButton', 'meal-1', '[data-more-meal-button="meal-1"]'],
		['day', '2026-12-03', '[data-day="2026-12-03"]'],
	] as const)('finds the %s marker with its value', (marker, value, selector) => {
		expect(markerSelector(marker, value)).toBe(selector);
	});

	it('finds the attribute an element is marked with', () => {
		const element = document.createElement('div');
		element.setAttribute(FOCUS_MARKERS.mealCard, 'meal-1');
		document.body.append(element);

		expect(document.querySelector(markerSelector('mealCard', 'meal-1'))).toBe(
			element,
		);
		element.remove();
	});
});
