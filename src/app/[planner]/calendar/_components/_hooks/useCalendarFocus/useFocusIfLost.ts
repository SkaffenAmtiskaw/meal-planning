'use client';

import { useContext } from 'react';

import { goBackIfOnScreen } from '#calendar/_components/_hooks/_utils/goBackIfOnScreen';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { MealFocusRequest } from './types';

/**
 * For a save that may take the user's place away when it finishes, such as a
 * delete that removes the card they're on. It gives them a place only if the
 * change left them with none, so a save that finishes late never pulls them
 * back from whatever they've gone on to. Focus goes to the meal, or to its day
 * if the meal isn't drawn. If that day is off screen, it goes to the selected
 * day, so the calendar stays put. Must be used within a CalendarFocusProvider.
 * @throws Error if used outside of CalendarFocusProvider
 */
export const useFocusIfLost = () => {
	const context = useContext(CalendarFocusContext);

	if (context === null) {
		throw new Error(
			'useFocusIfLost must be used within a CalendarFocusProvider',
		);
	}

	const { afterRedraw } = context;

	return (request: MealFocusRequest): void =>
		// Until the redraw, focus can still be on an element the change is about to take away.
		afterRedraw((view) => {
			// The browser puts focus on the body when the focused element goes.
			const isFocusLost = document.activeElement === document.body;
			if (isFocusLost) {
				goBackIfOnScreen(view, request.date, () => view.focusMeal(request));
			}
		});
};
