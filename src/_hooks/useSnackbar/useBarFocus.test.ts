import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBarFocus } from './useBarFocus';
import type { SnackbarMessage } from './types';

const getBarLayerId = vi.hoisted(() => vi.fn((): string | null => null));

vi.mock('@/_hooks/useLayer', () => ({
	useBarLayer: () => ({ barLayerId: getBarLayerId(), getBarLayerId }),
}));

const action = { label: 'Undo', run: vi.fn(async () => {}) };
const withButton: SnackbarMessage = { message: 'Moved to Fri, Sep 25', action };
const returnFocus = vi.fn();
const withoutButton: SnackbarMessage = {
	message: 'Moved back to Thu, Sep 24',
	returnFocus,
};

const renderBarFocus = () => renderHook(() => useBarFocus()).result.current;

describe('useBarFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('runs the action of the bar whose button is pressed', async () => {
		await renderBarFocus().press(withButton);

		expect(action.run).toHaveBeenCalledOnce();
	});

	it('leaves focus alone when no button was pressed before the message', () => {
		const { handOver } = renderBarFocus();

		expect(handOver(withButton)).toEqual({ takeFocus: false });
		expect(handOver(withoutButton)).toEqual({ takeFocus: false });
		expect(returnFocus).not.toHaveBeenCalled();
	});

	it('gives focus to the button of the message that follows a press', async () => {
		const { press, handOver } = renderBarFocus();
		await press(withButton);

		expect(handOver(withButton)).toEqual({ takeFocus: true });
	});

	it('sends focus where the message that follows a press says when it has no button', async () => {
		const { press, handOver } = renderBarFocus();
		await press(withButton);

		expect(handOver(withoutButton)).toEqual({ takeFocus: false });
		expect(returnFocus).toHaveBeenCalledOnce();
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

	it.each([
		['no layer has a place for the bar', null, true],
		['a layer has a place for the bar', 'modal', false],
	])('tells onClose whether the bar is on the page when × is pressed and %s', (_case, layerId, onPage) => {
		getBarLayerId.mockReturnValue(layerId);
		const onClose = vi.fn();

		renderBarFocus().dismiss({ ...withButton, onClose });

		expect(onClose).toHaveBeenCalledExactlyOnceWith({ onPage });
	});
});
