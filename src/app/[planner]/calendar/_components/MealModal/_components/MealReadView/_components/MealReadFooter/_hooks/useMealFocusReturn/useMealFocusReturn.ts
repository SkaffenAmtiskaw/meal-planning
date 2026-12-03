'use client';

import { useRef } from 'react';

import {
	type MealFocusRequest,
	useCalendarFocus,
} from '#calendar/_hooks/useCalendarFocus';

/**
 * Where focus goes once the bar a meal's quick action put up goes away: back
 * to the action's button while the modal is open, else to the meal's card on
 * the calendar. Pass `buttonRef` to the button.
 */
export const useMealFocusReturn = (mealId: string) => {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const { focusMeal } = useCalendarFocus();

	// React clears the ref once the modal has closed, so a set ref means the button is still on screen.
	const returnFocus = (
		days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>,
	) => {
		if (buttonRef.current) {
			buttonRef.current.focus();
		} else {
			focusMeal({ target: 'card', mealId, ...days });
		}
	};

	return { buttonRef, returnFocus };
};
