import { act, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { useWindowEvent } from '@mantine/hooks';

import { JumpKeyContext } from './JumpKeyContext';
import { JumpKeyProvider } from './JumpKeyProvider';
import type { JumpKeyContextValue } from './types';

const topLayer = vi.hoisted(() => ({ id: null as string | null }));

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));
vi.mock('@/_hooks/useLayer', () => ({
	useTopLayer: () => () => (topLayer.id === null ? null : { id: topLayer.id }),
}));
vi.mock('@/_utils/findResumeControl', () => ({
	findResumeControl: (box: HTMLElement) => box.querySelector('button'),
}));

// Runs the provider's latest window listener for an event's type, as the window would.
const hear = (event: Event) => {
	const listener = vi
		.mocked(useWindowEvent)
		.mock.calls.filter(([type]) => type === event.type)
		.at(-1)?.[1] as ((event: Event) => void) | undefined;
	listener?.call(window, event);
};

const button = (name: string) => screen.getByRole('button', { name });

let jumpKey: JumpKeyContextValue;

// Signs up the box around a button.
const addPlace = (name: string, layerId: string | null = null) => {
	const place = { layerId, boxRef: { current: button(name).parentElement } };
	return jumpKey.addPlace(place);
};

// Presses F6 and returns whether the app took the key from the browser.
const pressF6 = (keys: KeyboardEventInit = {}) => {
	const event = new KeyboardEvent('keydown', {
		key: 'F6',
		cancelable: true,
		...keys,
	});
	act(() => {
		window.dispatchEvent(event);
	});
	return event.defaultPrevented;
};

describe('JumpKeyProvider', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		topLayer.id = null;
		document.body.innerHTML = `
			<button>Thursday</button>
			<button>Saturday</button>
			<div><button>Undo</button><button>Close</button></div>
			<div><button>Add Meal</button></div>
		`;
		window.addEventListener('keydown', hear);
		window.addEventListener('focusin', hear);
		const { result } = renderHook(() => useContext(JumpKeyContext), {
			wrapper: JumpKeyProvider,
		});
		jumpKey = result.current as JumpKeyContextValue;
	});

	afterEach(() => {
		window.removeEventListener('keydown', hear);
		window.removeEventListener('focusin', hear);
		document.body.innerHTML = '';
	});

	it.each([
		['F6', {}],
		['Shift+F6', { shiftKey: true }],
	])('goes to the bar and back on %s', (_name, keys) => {
		addPlace('Undo');
		button('Saturday').focus();

		expect(pressF6(keys)).toBe(true);
		expect(document.activeElement).toBe(button('Undo'));

		expect(pressF6(keys)).toBe(true);
		expect(document.activeElement).toBe(button('Saturday'));
	});

	it('goes to × on a bar with only a ×', () => {
		button('Undo').remove();
		addPlace('Close');

		pressF6();

		expect(document.activeElement).toBe(button('Close'));
	});

	it('goes back for someone who reached the bar without F6, from any of its buttons', () => {
		addPlace('Undo');
		button('Saturday').focus();
		button('Undo').focus();
		button('Close').focus();

		expect(pressF6()).toBe(true);
		expect(document.activeElement).toBe(button('Saturday'));
	});

	it('goes back to the latest place the user came from', () => {
		addPlace('Undo');
		button('Thursday').focus();
		pressF6();
		button('Saturday').focus();
		pressF6();

		pressF6();

		expect(document.activeElement).toBe(button('Saturday'));
	});

	it('goes through each place before going back, and the other way round with Shift', () => {
		addPlace('Undo');
		addPlace('Add Meal');
		button('Saturday').focus();

		const forward = ['Undo', 'Add Meal', 'Saturday'];
		for (const name of forward) {
			pressF6();
			expect(document.activeElement).toBe(button(name));
		}
		for (const name of ['Add Meal', 'Undo', 'Saturday']) {
			pressF6({ shiftKey: true });
			expect(document.activeElement).toBe(button(name));
		}
	});

	it('keeps the place the user came from when Try again takes over from an Undo that has gone', () => {
		const removeUndo = addPlace('Undo');
		button('Saturday').focus();
		pressF6();

		// Focus drops to the page as Undo goes, so nothing has it when Try again takes it.
		removeUndo();
		button('Undo').remove();
		addPlace('Close');
		button('Close').focus();

		expect(pressF6()).toBe(true);
		expect(document.activeElement).toBe(button('Saturday'));
	});

	it('leaves F6 to the browser with no place to go to', () => {
		const removeUndo = addPlace('Undo');
		removeUndo();
		button('Saturday').focus();

		expect(pressF6()).toBe(false);
		expect(document.activeElement).toBe(button('Saturday'));
	});

	it('leaves F6 to the browser on the only place once the spot the user came from has left the page', () => {
		addPlace('Undo');
		button('Saturday').focus();
		pressF6();
		button('Saturday').remove();

		expect(pressF6()).toBe(false);
		expect(document.activeElement).toBe(button('Undo'));
	});

	it('goes only to places in the top layer', () => {
		addPlace('Undo');
		addPlace('Add Meal', 'modal');
		topLayer.id = 'modal';

		pressF6();

		expect(document.activeElement).toBe(button('Add Meal'));
	});

	it('leaves F6 to the browser while a picker or sheet is open over the bar', () => {
		addPlace('Undo', 'modal');
		topLayer.id = 'picker';
		button('Saturday').focus();

		expect(pressF6()).toBe(false);
		expect(document.activeElement).toBe(button('Saturday'));
	});

	it.each([
		['Ctrl+F6', { ctrlKey: true }],
		['Alt+F6', { altKey: true }],
		['Cmd+F6', { metaKey: true }],
		['another key', { key: 'F7' }],
	])('leaves %s to the browser', (_name, keys) => {
		addPlace('Undo');
		button('Saturday').focus();

		expect(pressF6(keys)).toBe(false);
		expect(document.activeElement).toBe(button('Saturday'));
	});
});
