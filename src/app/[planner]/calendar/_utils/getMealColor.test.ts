import { describe, expect, it } from 'vitest';

import { getMealColor } from './getMealColor';

describe('getMealColor', () => {
	it('keeps the color a meal with no description has today', () => {
		expect(getMealColor('Tacos')).toBe('lavender');
		expect(getMealColor('Spaghetti')).toBe('mauve');
		expect(getMealColor('Curry')).toBe('fern');
	});

	it('picks from the name and description together', () => {
		expect(getMealColor('Tacos', 'fish')).toBe('honey');
		expect(getMealColor('Tacos', 'beef')).toBe('sageMist');
	});

	it('distributes colors across different meal names', () => {
		const colors = new Set([
			getMealColor('Pasta'),
			getMealColor('Salad'),
			getMealColor('Soup'),
			getMealColor('Steak'),
			getMealColor('Tacos'),
			getMealColor('Curry'),
			getMealColor('Pizza'),
			getMealColor('Sushi'),
			getMealColor('Burger'),
			getMealColor('Ramen'),
		]);
		expect(colors.size).toBeGreaterThanOrEqual(5);
	});
});
