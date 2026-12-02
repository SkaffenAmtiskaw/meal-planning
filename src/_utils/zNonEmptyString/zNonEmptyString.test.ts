import { describe, expect, test } from 'vitest';

import { zNonEmptyString } from './zNonEmptyString';

describe('zNonEmptyString', () => {
	test.each([
		'José',
		'Zoë',
		'李明',
		'O’Brien',
		"Mom & Dad's",
		'Family (home)',
		'Meals 🍕',
	])('accepts %s', (name) => {
		expect(zNonEmptyString.safeParse(name).success).toBe(true);
	});

	test('accepts a string of 200 characters', () => {
		expect(zNonEmptyString.safeParse('a'.repeat(200)).success).toBe(true);
	});

	test('rejects an empty string', () => {
		const result = zNonEmptyString.safeParse('');

		expect(result.error?.issues[0].message).toBe(
			'Must be at least 1 character',
		);
	});
});
