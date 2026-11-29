import { describe, expect, it } from 'vitest';

import { TAG_COLOR_NAMES, TAG_COLORS } from './colors';

describe('TAG_COLORS', () => {
	it('has 10 tag colors', () => {
		expect(Object.keys(TAG_COLORS).length).toBe(10);
	});

	it('each tag has bg, text, and border properties', () => {
		for (const [, color] of Object.entries(TAG_COLORS)) {
			expect(color).toHaveProperty('bg');
			expect(color).toHaveProperty('text');
			expect(color).toHaveProperty('border');
			expect(color.bg).toMatch(/^#[0-9A-Fa-f]{6}$/);
			expect(color.text).toMatch(/^#[0-9A-Fa-f]{6}$/);
			expect(color.border).toMatch(/^#[0-9A-Fa-f]{6}$/);
		}
	});
});

describe('TAG_COLOR_NAMES', () => {
	it('contains exactly 10 entries', () => {
		expect(TAG_COLOR_NAMES).toHaveLength(10);
	});

	it('each entry is a key of TAG_COLORS', () => {
		const tagColorKeys = Object.keys(TAG_COLORS);
		for (const name of TAG_COLOR_NAMES) {
			expect(tagColorKeys).toContain(name);
		}
	});

	it('the first entry is tangerine and the last is slate', () => {
		expect(TAG_COLOR_NAMES[0]).toBe('tangerine');
		expect(TAG_COLOR_NAMES[9]).toBe('slate');
	});
});
