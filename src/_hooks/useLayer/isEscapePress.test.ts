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

	// Safari sends the Esc that ends composing with keyCode 229 and isComposing false.
	it('is false for Esc that Safari sends while an input method is composing', () => {
		expect(
			isEscapePress(
				new KeyboardEvent('keydown', {
					key: 'Escape',
					keyCode: 229,
					isComposing: false,
				}),
			),
		).toBe(false);
	});

	it('is false for other keys', () => {
		expect(isEscapePress(new KeyboardEvent('keydown', { key: 'Enter' }))).toBe(
			false,
		);
	});
});
