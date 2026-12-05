import { describe, expect, it, vi } from 'vitest';

import { nextTagColor } from './nextTagColor';

vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

describe('nextTagColor', () => {
	it('gives the first colour to a planner with no tags', () => {
		expect(nextTagColor(0)).toBe('tangerine');
	});

	it('gives the colours in order', () => {
		expect(nextTagColor(1)).toBe('rosewood');
	});

	it('starts the colours again once every one is used', () => {
		expect(nextTagColor(11)).toBe('rosewood');
	});
});
