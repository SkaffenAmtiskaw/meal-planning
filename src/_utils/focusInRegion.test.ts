import { describe, expect, it, vi } from 'vitest';

import { focusInRegion } from './focusInRegion';

// A region holding two buttons, and a button outside it.
const drawRegion = () => {
	document.body.innerHTML = `
		<div data-testid="region">
			<button data-pick="first">First</button>
			<button data-pick="first">Second</button>
		</div>
		<button data-pick="outside">Outside</button>
	`;
	return document.querySelector<HTMLElement>('[data-testid="region"]');
};

describe('focusInRegion', () => {
	it('focuses the first match in the region and reports it found one', () => {
		const region = drawRegion();

		expect(focusInRegion(region, '[data-pick="first"]')).toBe(true);
		expect(document.activeElement?.textContent).toBe('First');
	});

	it.each([
		[undefined, false],
		[{ preventScroll: true }, true],
	] as const)('with options %o, focuses with preventScroll %s', (options, preventScroll) => {
		const region = drawRegion();
		const target = region?.querySelector<HTMLElement>('button');
		if (!target) throw new Error('No button was drawn.');
		const focus = vi.spyOn(target, 'focus');

		focusInRegion(region, '[data-pick="first"]', options);

		expect(focus).toHaveBeenCalledWith({ preventScroll });
	});

	it('reports it found nothing for a match outside the region', () => {
		const region = drawRegion();

		expect(focusInRegion(region, '[data-pick="outside"]')).toBe(false);
		expect(document.activeElement).toBe(document.body);
	});

	it('finds nothing before the region is drawn', () => {
		expect(focusInRegion(null, '[data-pick="first"]')).toBe(false);
	});
});
