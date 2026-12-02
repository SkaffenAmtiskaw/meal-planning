'use client';

import type { MealInput } from '@/_actions/calendar/types';
import { useAsyncStatus } from '@/_hooks';
import type { ActionResult } from '@/_utils/actionResult';

import type { MealFormSubmit } from './types';

/**
 * A meal form's save: the caller decides what saving calls and what happens
 * once it works, so the form never knows whether it's adding or editing. The
 * save stays busy until the refreshed calendar is on screen.
 */
export const useMealFormSubmit = (
	save: (input: MealInput) => Promise<ActionResult>,
	// Gets the meal as it was saved, so a message can use what went to the server.
	onSuccess: (saved: MealInput) => void,
): MealFormSubmit => {
	const { status, error, run, reset } = useAsyncStatus();

	const onSubmit = (input: MealInput) => {
		run(
			() => save(input),
			() => onSuccess(input),
		);
	};

	return { onSubmit, status, error, reset };
};
