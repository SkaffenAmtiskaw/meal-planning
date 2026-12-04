import { describe, expect, it } from 'vitest';

import { isBookmark } from './isBookmark';

describe('isBookmark', () => {
	it('is true for a bookmark', () => {
		expect(
			isBookmark({
				_id: '507f1f77bcf86cd799439012',
				name: 'Pancakes',
				url: 'https://example.com/pancakes',
				tags: [],
			}),
		).toBe(true);
	});

	it('is false for a recipe', () => {
		expect(
			isBookmark({
				_id: '507f1f77bcf86cd799439013',
				name: 'Black Bean Tacos',
				ingredients: [],
				instructions: [],
			}),
		).toBe(false);
	});
});
