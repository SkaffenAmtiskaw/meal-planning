import { describe, expect, it } from 'vitest';

import { escClearsSearch } from './escClearsSearch';

describe('escClearsSearch', () => {
	it.each([
		{ hasText: true, linking: false, clears: true },
		{ hasText: false, linking: false, clears: false },
		{ hasText: true, linking: true, clears: false },
		{ hasText: false, linking: true, clears: false },
	])('is $clears with text $hasText while linking $linking', ({
		hasText,
		linking,
		clears,
	}) => {
		expect(escClearsSearch({ hasText, linking })).toBe(clears);
	});
});
