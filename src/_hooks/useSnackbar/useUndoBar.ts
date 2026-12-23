'use client';

import { useCallback } from 'react';

import { useSnackbar } from './useSnackbar';
import type { UndoBar } from './types';

const UNDO_DURATION_MS = 6000;

/**
 * Shows a confirmation with Undo for 6 seconds. Undo shows it's working, then
 * the bar says it's undone for 4 seconds, or says Undo failed, with Try again
 * running the Undo again.
 */
export const useUndoBar = (): ((bar: UndoBar) => void) => {
	const { show } = useSnackbar();

	return useCallback(
		({
			message,
			undo,
			undoneMessage,
			undoFailedMessage,
			origin,
			returnFocus,
			onClose,
		}: UndoBar) => {
			const runUndo = async () => {
				const undone = await undo(() =>
					show({ message: undoneMessage, origin, returnFocus }),
				);
				if (!undone) {
					show({
						message: undoFailedMessage,
						tone: 'failure',
						action: { label: 'Try again', run: runUndo },
						origin,
						onClose,
					});
				}
			};
			show({
				message,
				duration: UNDO_DURATION_MS,
				action: { label: 'Undo', run: runUndo },
				origin,
				onClose,
			});
		},
		[show],
	);
};
