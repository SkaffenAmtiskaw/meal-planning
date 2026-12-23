import { afterEach, describe, expect, it } from 'vitest';

import { findResumeControl } from './findResumeControl';

const drawBox = (html: string) => {
	document.body.innerHTML = `<section>${html}</section>`;
	return document.querySelector('section') as HTMLElement;
};

const found = (box: HTMLElement) =>
	findResumeControl(box, box.querySelector<HTMLElement>('[data-bar]'))
		?.textContent;

const HEADER = '<header><button>Close</button></header>';

describe('findResumeControl', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('finds the first control after the header', () => {
		const box = drawBox(
			`${HEADER}<div><button>Date</button><button>Save</button></div>`,
		);

		expect(found(box)).toBe('Date');
	});

	it('prefers the control marked as where focus starts, wherever it sits', () => {
		const box = drawBox(
			`${HEADER}<button>Discard changes</button><button data-autofocus>Keep editing</button>`,
		);

		expect(found(box)).toBe('Keep editing');
	});

	it('passes over a marked control that is disabled', () => {
		const box = drawBox(
			`${HEADER}<button>Confirm</button><button data-autofocus disabled>Cancel</button>`,
		);

		expect(found(box)).toBe('Confirm');
	});

	it.each([
		['a disabled button', '<button disabled>Skipped</button>'],
		[
			'a button in a disabled fieldset',
			'<fieldset disabled><button>Skipped</button></fieldset>',
		],
		['a hidden input', '<input type="hidden" />'],
		[
			'an element Tab passes over',
			'<button tabindex="-1">Skipped</button><div tabindex="-1">Skipped</div>',
		],
		['a link that goes nowhere', '<a>Skipped</a>'],
	])('passes over %s', (_case, skipped) => {
		const box = drawBox(`${HEADER}${skipped}<button>Date</button>`);

		expect(found(box)).toBe('Date');
	});

	it('passes over the controls inside the part to skip', () => {
		const box = drawBox(
			`${HEADER}<div data-bar><button data-autofocus>Undo</button></div><button>Date</button>`,
		);

		expect(found(box)).toBe('Date');
	});

	it('finds the first control in a box with no header', () => {
		const box = drawBox('<button>First</button><button>Second</button>');

		expect(found(box)).toBe('First');
	});

	it('falls back to the box when no control after the header can take focus', () => {
		const box = drawBox(
			`${HEADER}<p>Text</p><div data-bar><button>Undo</button></div>`,
		);

		expect(findResumeControl(box, box.querySelector('[data-bar]'))).toBe(box);
	});
});
