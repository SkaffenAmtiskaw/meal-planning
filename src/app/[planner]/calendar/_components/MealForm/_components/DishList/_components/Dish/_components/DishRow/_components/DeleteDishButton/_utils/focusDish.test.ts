import { afterEach, describe, expect, it } from 'vitest';

import { focusDish } from './focusDish';

describe('focusDish', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it("focuses the marked control in that dish's row", () => {
		document.body.innerHTML = `
			<div data-dish-key="soup"><input data-dish-focus aria-label="soup" /></div>
			<div data-dish-key="rice"><button>Delete</button><input data-dish-focus aria-label="rice" /></div>
		`;

		focusDish('rice');

		expect(document.activeElement?.getAttribute('aria-label')).toBe('rice');
	});

	it('does nothing when the row has no marked control', () => {
		document.body.innerHTML = '<div data-dish-key="soup"><input /></div>';

		focusDish('soup');

		expect(document.activeElement).toBe(document.body);
	});
});
