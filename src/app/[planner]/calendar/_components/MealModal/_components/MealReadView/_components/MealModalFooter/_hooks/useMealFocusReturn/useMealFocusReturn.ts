'use client';

import { useRef } from 'react';

import {
	type MealFocusTarget,
	useCalendarGridFocus,
} from '#calendar/_hooks/useCalendarGridFocus';

/**
 * Where focus goes once the bar a meal's quick action put up goes away: back
 * to the action's button while the modal is open, else to the meal on the
 * calendar. Pass `buttonRef` to the button.
 */
export const useMealFocusReturn = (mealId: string) => {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const { focusMeal } = useCalendarGridFocus();

	// React clears the ref once the modal has closed, so a set ref means the button is still on screen.
	const returnFocus = (target: Omit<MealFocusTarget, 'mealId'>) => {
		if (buttonRef.current) {
			buttonRef.current.focus();
		} else {
			focusMeal({ mealId, ...target });
		}
	};

	return { buttonRef, returnFocus };
};
