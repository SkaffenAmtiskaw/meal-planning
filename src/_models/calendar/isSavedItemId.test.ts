import { describe, expect, it } from 'vitest';

import { isSavedItemId } from './isSavedItemId';

describe('isSavedItemId', () => {
	it("is true for a bare string, a saved item's id", () => {
		expect(isSavedItemId('507f1f77bcf86cd799439012')).toBe(true);
	});

	it.each([
		['a url', { url: 'https://example.com' }],
		['a reference', { ref: 'The Flavor Bible, p. 12' }],
		['no source', undefined],
	])('is false for %s', (_, source) => {
		expect(isSavedItemId(source)).toBe(false);
	});
});
