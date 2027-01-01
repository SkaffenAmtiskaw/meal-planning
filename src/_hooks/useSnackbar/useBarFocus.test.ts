import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { focusInLayer } from './focusInLayer';
import { useBarFocus } from './useBarFocus';
import type { ShownMessage, SnackbarMessage } from './types';

type BarLayer = { boxRef: { current: HTMLElement | null } } | null;
const getBarLayer = vi.hoisted(() => vi.fn((): BarLayer => null));

vi.mock('@/_hooks/useLayer', () => ({ useBarLayer: () => ({ getBarLayer }) }));
vi.mock('./focusInLayer', () => ({ focusInLayer: vi.fn() }));

const action = { label: 'Undo', run: vi.fn(async () => {}) };
const origin = { current: document.createElement('button') };
const returnFocus = vi.fn();
const onClose = vi.fn();
const withButton: SnackbarMessage = {
	message: 'Moved to Fri, Sep 25',
	action,
	origin,
	onClose,
};
const withoutButton: SnackbarMessage = {
	message: 'Moved back to Thu, Sep 24',
	origin,
	returnFocus,
};

const box = document.createElement('div');
const bar = document.createElement('div');
const layer = { boxRef: { current: box } };

const shown = (
	message: SnackbarMessage,
	{ id = 1, takeFocus = false } = {},
): ShownMessage => ({ ...message, id, takeFocus });

// Draws the bar with this message. `rerender` draws the next one.
const renderBarFocus = (message: ShownMessage) => {
	const rendered = renderHook((current) => useBarFocus(current), {
		initialProps: message,
	});
	rendered.result.current.barRef.current = bar;
	return rendered;
};

describe('useBarFocus', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('runs the action of the bar whose button is pressed', async () => {
		const { result } = renderBarFocus(shown(withButton));

		await result.current.press();

		expect(action.run).toHaveBeenCalledOnce();
	});

	it('hands focus over to the first message after a press, and to no other', async () => {
		const { result } = renderBarFocus(shown(withButton));
		expect(result.current.handOver(withButton)).toEqual({ takeFocus: false });

		await result.current.press();

		expect(result.current.handOver(withButton)).toEqual({ takeFocus: true });
		expect(result.current.handOver(withButton)).toEqual({ takeFocus: false });
	});

	it('leaves focus where × put it when a pressed button’s result arrives after ×', async () => {
		const { result } = renderBarFocus(shown(withButton));
		await result.current.press();
		result.current.dismiss();

		expect(result.current.handOver(withButton)).toEqual({ takeFocus: false });
	});

	it('leaves focus alone when a message that doesn’t take it over is drawn', () => {
		getBarLayer.mockReturnValue(layer);

		renderBarFocus(shown(withoutButton));

		expect(returnFocus).not.toHaveBeenCalled();
		expect(focusInLayer).not.toHaveBeenCalled();
	});

	describe('on the page', () => {
		it('runs the page’s focus step before a message with no button that follows a press is drawn, and not again once it is', async () => {
			const { result, rerender } = renderBarFocus(shown(withButton));
			await result.current.press();

			const { takeFocus } = result.current.handOver(withoutButton);
			expect(returnFocus).toHaveBeenCalledOnce();

			rerender(shown(withoutButton, { id: 2, takeFocus }));
			expect(returnFocus).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});

		it('runs the page’s focus step on ×', () => {
			renderBarFocus(shown(withButton)).result.current.dismiss();

			expect(onClose).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});
	});

	describe('with a layer open that has a place for the bar', () => {
		beforeEach(() => {
			getBarLayer.mockReturnValue(layer);
		});

		// Such as a failed Undo, whose red bar has Try again.
		it('leaves focus to the message’s own button when it has one', () => {
			const { rerender } = renderBarFocus(shown(withButton));

			rerender(
				shown({ ...withButton, returnFocus }, { id: 2, takeFocus: true }),
			);

			expect(returnFocus).not.toHaveBeenCalled();
			expect(focusInLayer).not.toHaveBeenCalled();
		});

		it('keeps focus in the layer once a message with no button that follows a press is drawn', async () => {
			const { result, rerender } = renderBarFocus(shown(withButton));
			await result.current.press();
			const { takeFocus } = result.current.handOver(withoutButton);

			rerender(shown(withoutButton, { id: 2, takeFocus }));

			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(
				box,
				origin.current,
				bar,
			);
			expect(returnFocus).not.toHaveBeenCalled();
		});

		it('keeps focus in the layer on ×', () => {
			renderBarFocus(shown(withButton)).result.current.dismiss();

			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(
				box,
				origin.current,
				bar,
			);
			expect(onClose).not.toHaveBeenCalled();
		});

		it('knows of no button for a message that names none', () => {
			renderBarFocus(
				shown({ message: 'Deleted Dinner', action, onClose }),
			).result.current.dismiss();

			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(box, null, bar);
		});

		// Such as the ⋯ sheet of the meal an Undo moved, which goes with the meal's card.
		it('runs the page’s focus step when the layer goes as the message is drawn', async () => {
			const { result, rerender } = renderBarFocus(shown(withButton));
			await result.current.press();
			const { takeFocus } = result.current.handOver(withoutButton);
			expect(returnFocus).not.toHaveBeenCalled();
			getBarLayer.mockReturnValue(null);

			rerender(shown(withoutButton, { id: 2, takeFocus }));

			expect(returnFocus).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});
	});
});
