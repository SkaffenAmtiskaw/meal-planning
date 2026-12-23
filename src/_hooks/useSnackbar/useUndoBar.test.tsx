import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { SnackbarContext } from './SnackbarContext';
import { useUndoBar } from './useUndoBar';
import type { SnackbarMessage } from './types';

const show = vi.fn();
const wrapper = ({ children }: { children: ReactNode }) => (
	<SnackbarContext.Provider value={{ show }}>
		{children}
	</SnackbarContext.Provider>
);

const returnFocus = vi.fn();
const onClose = vi.fn();
const origin = { current: null };

// Shows the bar with an Undo that calls `onUndone` and resolves to whether it worked, one result per press.
const showBar = (...worked: boolean[]) => {
	const undo = vi.fn(async (onUndone: () => void) => {
		const ok = worked.shift() ?? false;
		if (ok) onUndone();
		return ok;
	});
	const { result } = renderHook(() => useUndoBar(), { wrapper });
	result.current({
		message: 'Moved to Fri, Sep 25',
		undo,
		undoneMessage: 'Moved back to Thu, Sep 24',
		undoFailedMessage: "Couldn't undo the move.",
		origin,
		returnFocus,
		onClose,
	});
	return undo;
};

const lastShown = (): SnackbarMessage => show.mock.lastCall?.[0];

// Presses the button on the message showing, as the bar does.
const press = () => lastShown().action?.run();

describe('useUndoBar', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('shows the message with Undo for 6 seconds', () => {
		showBar();

		expect(lastShown()).toMatchObject({
			message: 'Moved to Fri, Sep 25',
			duration: 6000,
			action: { label: 'Undo' },
		});
		expect(lastShown().tone).toBeUndefined();
	});

	it('gives the bar with Undo the instruction for ×, and not the one for an Undo that worked', () => {
		showBar();

		expect(lastShown().onClose).toBe(onClose);
		expect(lastShown().returnFocus).toBeUndefined();
	});

	it('shows the undone message, with no button, once Undo works', async () => {
		const undo = showBar(true);

		await press();

		expect(undo).toHaveBeenCalledOnce();
		expect(lastShown()).toEqual({
			message: 'Moved back to Thu, Sep 24',
			origin,
			returnFocus,
		});
	});

	it('names the button that made the change on every bar, so Try again still knows it', async () => {
		showBar(false, true);
		await press();
		await press();

		expect(show.mock.calls.map(([shown]) => shown.origin)).toEqual([
			origin,
			origin,
			origin,
		]);
	});

	it('shows a red bar with Try again when Undo fails', async () => {
		showBar(false);

		await press();

		expect(lastShown()).toMatchObject({
			message: "Couldn't undo the move.",
			tone: 'failure',
			action: { label: 'Try again' },
			onClose,
		});
		expect(lastShown().returnFocus).toBeUndefined();
	});

	it('runs the Undo again from Try again, and shows the red bar again when it fails again', async () => {
		const undo = showBar(false, false);

		await press();
		await press();

		expect(undo).toHaveBeenCalledTimes(2);
		expect(show).toHaveBeenCalledTimes(3);
		expect(lastShown()).toMatchObject({
			message: "Couldn't undo the move.",
			action: { label: 'Try again' },
		});
	});

	it('runs no focus step of its own when Undo fails, so a failure never moves the page', async () => {
		showBar(false);

		await press();

		expect(returnFocus).not.toHaveBeenCalled();
		expect(onClose).not.toHaveBeenCalled();
	});

	it('does the same when Try again works as when Undo does, focus step included', async () => {
		showBar(true);
		await press();
		const afterUndo = lastShown();

		const undo = showBar(false, true);
		await press();
		await press();

		expect(undo).toHaveBeenCalledTimes(2);
		expect(lastShown()).toEqual(afterUndo);
		expect(lastShown().returnFocus).toBe(returnFocus);
	});
});
