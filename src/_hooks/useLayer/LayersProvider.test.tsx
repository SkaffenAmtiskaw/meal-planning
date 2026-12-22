import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useWindowEvent } from '@mantine/hooks';

import { LayersProvider } from './LayersProvider';
import { useLayerList } from './useLayerList';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

// Runs the provider's latest window listener for an event's type, as the window would.
const dispatch = (event: Event) =>
	act(() => {
		const listener = vi
			.mocked(useWindowEvent)
			.mock.calls.filter(([type]) => type === event.type)
			.at(-1)?.[1] as ((event: Event) => void) | undefined;
		listener?.call(window, event);
	});

// Esc pressed with focus on `target`.
const escapeOn = (target: HTMLElement) => {
	const event = new KeyboardEvent('keydown', { key: 'Escape' });
	Object.defineProperty(event, 'target', { value: target });
	return event;
};

const renderList = () => {
	const { result } = renderHook(() => useLayerList(), {
		wrapper: LayersProvider,
	});
	return result.current;
};

describe('LayersProvider', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// So it decides who gets Esc before any element's own handler runs.
	it('hears Esc on the window in the capture phase', () => {
		renderList();

		expect(useWindowEvent).toHaveBeenCalledWith(
			'keydown',
			expect.any(Function),
			{ capture: true },
		);
	});

	it('hands Esc to the list', () => {
		const list = renderList();
		const pressEscape = vi.spyOn(list, 'pressEscape');

		dispatch(escapeOn(document.body));

		expect(pressEscape).toHaveBeenCalledOnce();
	});

	it('ignores other keys', () => {
		const list = renderList();
		const pressEscape = vi.spyOn(list, 'pressEscape');

		dispatch(new KeyboardEvent('keydown', { key: 'Enter' }));

		expect(pressEscape).not.toHaveBeenCalled();
	});

	it('leaves Esc to a Mantine element that marks its Esc as its own, such as an open combobox', () => {
		const list = renderList();
		const pressEscape = vi.spyOn(list, 'pressEscape');
		const input = document.createElement('input');
		input.setAttribute('data-mantine-stop-propagation', 'true');

		dispatch(escapeOn(input));

		expect(pressEscape).not.toHaveBeenCalled();
	});

	it('tells the list about the press and the click, so it waits for the click that closed a layer', () => {
		const list = renderList();
		const closePicker = list.open({
			id: 'picker',
			parentId: null,
			showsBar: false,
			zIndex: 200,
			close: vi.fn(),
		});

		dispatch(new Event('pointerdown'));
		act(closePicker);
		expect(list.getState().waitingForClick).toBe(true);

		dispatch(new Event('pointerup'));
		dispatch(new Event('click'));
		expect(list.getState().waitingForClick).toBe(false);
	});

	it('tells the list when the press ends', () => {
		const list = renderList();
		const closePicker = list.open({
			id: 'picker',
			parentId: null,
			showsBar: false,
			zIndex: 200,
			close: vi.fn(),
		});

		dispatch(new Event('pointerdown'));
		dispatch(new Event('pointerup'));
		act(closePicker);

		expect(list.getState().waitingForClick).toBe(false);
	});
});
