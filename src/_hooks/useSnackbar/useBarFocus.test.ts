import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { focusInLayer } from './focusInLayer';
import { useBarFocus } from './useBarFocus';
import type { SnackbarMessage } from './types';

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
const modal = { boxRef: { current: box } };

const renderBarFocus = () => {
	const barFocus = renderHook(() => useBarFocus()).result.current;
	barFocus.barRef.current = bar;
	return barFocus;
};

describe('useBarFocus', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('runs the action of the bar whose button is pressed', async () => {
		await renderBarFocus().press(withButton);

		expect(action.run).toHaveBeenCalledOnce();
	});

	it('leaves focus alone when no button was pressed before the message', () => {
		getBarLayer.mockReturnValue(modal);
		const { handOver } = renderBarFocus();

		expect(handOver(withButton)).toEqual({ takeFocus: false });
		expect(handOver(withoutButton)).toEqual({ takeFocus: false });
		expect(returnFocus).not.toHaveBeenCalled();
		expect(focusInLayer).not.toHaveBeenCalled();
	});

	it('moves focus only for the first message after a press', async () => {
		const { press, handOver } = renderBarFocus();
		await press(withButton);
		handOver(withButton);

		expect(handOver(withButton)).toEqual({ takeFocus: false });
	});

	it('leaves focus where × put it when a pressed button’s result arrives after ×', async () => {
		const { press, dismiss, handOver } = renderBarFocus();
		await press(withButton);
		dismiss(withButton);

		expect(handOver(withButton)).toEqual({ takeFocus: false });
	});

	describe('on the page', () => {
		it('gives focus to the button of the message that follows a press', async () => {
			const { press, handOver } = renderBarFocus();
			await press(withButton);

			expect(handOver(withButton)).toEqual({ takeFocus: true });
		});

		it('runs the page’s focus step for a message with no button that follows a press', async () => {
			const { press, handOver } = renderBarFocus();
			await press(withButton);

			expect(handOver(withoutButton)).toEqual({ takeFocus: false });
			expect(returnFocus).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});

		it('runs the page’s focus step on ×', () => {
			renderBarFocus().dismiss(withButton);

			expect(onClose).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});
	});

	describe('with a modal open', () => {
		beforeEach(() => {
			getBarLayer.mockReturnValue(modal);
		});

		// Such as a failed Undo, whose red bar has Try again.
		it('gives focus to the button of the message that follows a press, and runs no focus step', async () => {
			const { press, handOver } = renderBarFocus();
			await press(withButton);

			expect(handOver({ ...withButton, returnFocus })).toEqual({
				takeFocus: true,
			});
			expect(returnFocus).not.toHaveBeenCalled();
			expect(focusInLayer).not.toHaveBeenCalled();
		});

		it('keeps focus in the modal for a message with no button that follows a press', async () => {
			const { press, handOver } = renderBarFocus();
			await press(withButton);

			expect(handOver(withoutButton)).toEqual({ takeFocus: false });
			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(
				box,
				origin.current,
				bar,
			);
			expect(returnFocus).not.toHaveBeenCalled();
		});

		it('keeps focus in the modal on ×', () => {
			renderBarFocus().dismiss(withButton);

			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(
				box,
				origin.current,
				bar,
			);
			expect(onClose).not.toHaveBeenCalled();
		});

		it('knows of no button for a message that names none', () => {
			renderBarFocus().dismiss({ message: 'Deleted Dinner', action, onClose });

			expect(focusInLayer).toHaveBeenCalledExactlyOnceWith(box, null, bar);
		});

		it('runs the page’s focus step when the modal closed while the action ran', async () => {
			const { press, handOver } = renderBarFocus();
			await press(withButton);
			getBarLayer.mockReturnValue(null);

			handOver(withoutButton);

			expect(returnFocus).toHaveBeenCalledOnce();
			expect(focusInLayer).not.toHaveBeenCalled();
		});
	});
});
