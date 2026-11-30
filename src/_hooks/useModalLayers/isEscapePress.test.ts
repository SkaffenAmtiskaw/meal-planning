import { describe, expect, it } from 'vitest';

import { isEscapePress } from './isEscapePress';

describe('isEscapePress', () => {
	it('is true for Esc', () => {
		expect(isEscapePress(new KeyboardEvent('keydown', { key: 'Escape' }))).toBe(
			true,
		);
	});

	it('is false for Esc while an input method is composing', () => {
		expect(
			isEscapePress(
				new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }),
			),
		).toBe(false);
	});

	it('is false for other keys', () => {
		expect(isEscapePress(new KeyboardEvent('keydown', { key: 'Enter' }))).toBe(
			false,
		);
	});
});
