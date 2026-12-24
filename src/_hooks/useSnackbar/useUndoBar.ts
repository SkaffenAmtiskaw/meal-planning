'use client';

import { useCallback } from 'react';

import { useSnackbar } from './useSnackbar';
import type { UndoBar } from './types';

/**
 * Shows a confirmation with Undo. Undo shows it's working, then the bar says
 * it's undone, or says Undo failed, with Try again running the Undo again.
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
				action: { label: 'Undo', run: runUndo },
				origin,
				onClose,
			});
		},
		[show],
	);
};
