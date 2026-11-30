import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useWindowEvent } from '@mantine/hooks';

import { useModalLayers } from './useModalLayers';
import type { Layer } from './types';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

// Runs the frame's latest listener for an event type, as the window would.
const dispatch = (event: Event) =>
	act(() => {
		const listener = vi
			.mocked(useWindowEvent)
			.mock.calls.filter(([type]) => type === event.type)
			.at(-1)?.[1] as ((event: Event) => void) | undefined;
		listener?.call(window, event);
	});

const pressKey = (key: string) =>
	dispatch(new KeyboardEvent('keydown', { key }));

describe('useModalLayers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// Opens a layer in the frame and returns the function that closes it.
	const open = (
		result: { current: ReturnType<typeof useModalLayers> },
		layer: Layer,
	) => {
		let release = () => {};
		act(() => {
			release = result.current.register(layer);
		});
		return () => act(() => release());
	};

	it('leaves both closes on while no layer holds one', () => {
		const { result } = renderHook(() => useModalLayers());

		expect(result.current.rootProps).toEqual({
			closeOnEscape: true,
			closeOnClickOutside: true,
		});
	});

	it('holds off a close until every layer holding it releases', () => {
		const { result } = renderHook(() => useModalLayers());

		const closeFirst = open(result, { hold: 'escape' });
		const closeSecond = open(result, { hold: 'escape' });
		expect(result.current.rootProps.closeOnEscape).toBe(false);

		closeFirst();
		expect(result.current.rootProps.closeOnEscape).toBe(false);

		closeSecond();
		expect(result.current.rootProps.closeOnEscape).toBe(true);
	});

	it('holds off only the close a layer holds', () => {
		const { result } = renderHook(() => useModalLayers());

		open(result, { hold: 'outsideClick' });

		expect(result.current.rootProps).toEqual({
			closeOnEscape: true,
			closeOnClickOutside: false,
		});
	});

	// Mantine's popover closes when the button goes down, before the click reaches the modal's backdrop.
	it('keeps the frame’s outside-click close off until the click that closed a layer lands', () => {
		const { result } = renderHook(() => useModalLayers());
		const closePicker = open(result, { hold: 'outsideClick' });

		dispatch(new Event('pointerdown'));
		closePicker();
		expect(result.current.rootProps.closeOnClickOutside).toBe(false);

		dispatch(new Event('pointerup'));
		dispatch(new Event('click'));
		expect(result.current.rootProps.closeOnClickOutside).toBe(true);
	});

	it('lets the frame’s outside-click close back on at the next press, when the press that closed a layer never became a click', () => {
		const { result } = renderHook(() => useModalLayers());
		const closePicker = open(result, { hold: 'outsideClick' });
		dispatch(new Event('pointerdown'));
		closePicker();
		dispatch(new Event('pointerup'));

		dispatch(new Event('pointerdown'));

		expect(result.current.rootProps.closeOnClickOutside).toBe(true);
	});

	it('lets the frame’s outside-click close back on at once when a layer closes with no press, such as on Esc', () => {
		const { result } = renderHook(() => useModalLayers());
		const closePicker = open(result, { hold: 'outsideClick' });

		closePicker();

		expect(result.current.rootProps.closeOnClickOutside).toBe(true);
	});

	it('runs only the newest Esc layer’s handler on Esc', () => {
		const { result } = renderHook(() => useModalLayers());
		const older = vi.fn();
		const newer = vi.fn();
		open(result, { hold: 'escape', onEscape: older });
		open(result, { hold: 'escape', onEscape: newer });

		pressKey('Escape');

		expect(newer).toHaveBeenCalledOnce();
		expect(older).not.toHaveBeenCalled();
	});

	it('skips layers that hold only an outside click', () => {
		const { result } = renderHook(() => useModalLayers());
		const onEscape = vi.fn();
		open(result, { hold: 'escape', onEscape });
		open(result, { hold: 'outsideClick' });

		pressKey('Escape');

		expect(onEscape).toHaveBeenCalledOnce();
	});

	it('closes a picker over a note box, then the note box, then lets the frame close', () => {
		const { result } = renderHook(() => useModalLayers());
		const cancelNote = vi.fn();
		const closePicker = vi.fn();
		const closeNoteLayers = [
			open(result, { hold: 'escape', onEscape: cancelNote }),
			open(result, { hold: 'outsideClick' }),
		];
		const closePickerLayer = open(result, {
			hold: 'escape',
			onEscape: closePicker,
		});

		pressKey('Escape');
		expect(closePicker).toHaveBeenCalledOnce();
		expect(cancelNote).not.toHaveBeenCalled();
		closePickerLayer();

		pressKey('Escape');
		expect(cancelNote).toHaveBeenCalledOnce();
		expect(closePicker).toHaveBeenCalledOnce();
		for (const close of closeNoteLayers) {
			close();
		}

		expect(result.current.rootProps.closeOnEscape).toBe(true);
	});

	it('holds off the frame’s Esc for a layer with no handler, and runs nothing on Esc', () => {
		const { result } = renderHook(() => useModalLayers());
		const older = vi.fn();
		open(result, { hold: 'escape', onEscape: older });
		open(result, { hold: 'escape' });

		pressKey('Escape');

		expect(result.current.rootProps.closeOnEscape).toBe(false);
		expect(older).not.toHaveBeenCalled();
	});

	it('ignores other keys', () => {
		const { result } = renderHook(() => useModalLayers());
		const onEscape = vi.fn();
		open(result, { hold: 'escape', onEscape });

		pressKey('Enter');

		expect(onEscape).not.toHaveBeenCalled();
	});
});
