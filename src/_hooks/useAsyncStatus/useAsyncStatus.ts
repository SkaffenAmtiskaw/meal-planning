'use client';

import { useCallback, useState, useTransition } from 'react';

import type { ActionResult } from '@/_utils/actionResult';
import { catchify } from '@/_utils/catchify';

import type { AsyncStatus } from './types';

interface UseAsyncStatusResult {
	status: AsyncStatus;
	error: string | null;
	run: <T>(
		fn: () => Promise<ActionResult<T>>,
		onSuccess?: (data: T) => void,
	) => Promise<ActionResult<T> | undefined>;
	reset: () => void;
}

/**
 * Runs a save and tracks it. The save runs in a transition, so it stays
 * loading until the page the save refreshes is on screen, and `onSuccess`
 * lands in the same render as that page.
 */
export const useAsyncStatus = (): UseAsyncStatusResult => {
	const [settled, setSettled] =
		useState<Exclude<AsyncStatus, 'loading'>>('idle');
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	const run = useCallback(
		<T>(
			fn: () => Promise<ActionResult<T>>,
			onSuccess?: (data: T) => void,
		): Promise<ActionResult<T> | undefined> => {
			setSettled('idle');
			setError(null);

			return new Promise((resolve) => {
				startTransition(async () => {
					const [result, exception] = await catchify(fn);

					// React drops an update after an await out of the transition unless it's wrapped again.
					startTransition(() => {
						if (exception) {
							setSettled('error');
							setError(exception.message);
							resolve(undefined);
							return;
						}
						if (!result?.ok) {
							setSettled('error');
							setError(result?.error || 'An unexpected error occurred');
							resolve(result);
							return;
						}
						setSettled('success');
						onSuccess?.(result.data);
						resolve(result);
					});
				});
			});
		},
		[],
	);

	const reset = useCallback(() => {
		setSettled('idle');
		setError(null);
	}, []);

	return { status: pending ? 'loading' : settled, error, run, reset };
};
