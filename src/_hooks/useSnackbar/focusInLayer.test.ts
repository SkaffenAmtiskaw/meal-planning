import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { findResumeControl } from '@/_utils/findResumeControl';

import { focusInLayer } from './focusInLayer';

vi.mock('@/_utils/findResumeControl', () => ({ findResumeControl: vi.fn() }));

const addButton = (parent: HTMLElement) => {
	const button = document.createElement('button');
	parent.append(button);
	return button;
};

let box: HTMLElement;
let resumeControl: HTMLElement;
const bar = document.createElement('div');

describe('focusInLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		box = document.createElement('div');
		document.body.append(box);
		resumeControl = addButton(box);
		vi.mocked(findResumeControl).mockReturnValue(resumeControl);
	});

	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('focuses the button that made the change when it’s in the box', () => {
		const origin = addButton(box);

		focusInLayer(box, origin, bar);

		expect(document.activeElement).toBe(origin);
	});

	it.each([
		['is outside the box', () => addButton(document.body)],
		['has gone', () => null],
	])('focuses where the user carries on, passing over the bar, when that button %s', (_case, origin) => {
		focusInLayer(box, origin(), bar);

		expect(findResumeControl).toHaveBeenCalledWith(box, bar);
		expect(document.activeElement).toBe(resumeControl);
	});

	// Mantine draws a modal's box a moment after it opens, and then focuses it.
	it('leaves focus alone while the box isn’t drawn yet', () => {
		focusInLayer(null, null, bar);

		expect(document.activeElement).toBe(document.body);
	});
});
