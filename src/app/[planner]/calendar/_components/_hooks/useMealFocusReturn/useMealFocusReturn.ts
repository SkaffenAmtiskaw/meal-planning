'use client';

import { useRef } from 'react';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';

import type { MealFocusReturn } from './types';

/**
 * Where focus goes after an action on a meal: back to the action's button
 * while it's drawn, else to the meal's card on the calendar. Pass `buttonRef`
 * to the button, or leave it off to always send focus to the card. The
 * calendar's focus service outlives the card, so the card is found after the
 * action moves the meal to another day.
 */
export const useMealFocusReturn = (mealId: string): MealFocusReturn => {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const { focusMeal } = useCalendarFocus();

	// React clears the ref once the button is gone, so a set ref means it's still drawn, though it may be scrolled out of sight.
	const returnFocus: MealFocusReturn['returnFocus'] = (days) => {
		if (buttonRef.current) {
			buttonRef.current.focus();
		} else {
			focusMeal({ target: 'card', mealId, ...days });
		}
	};

	return { buttonRef, returnFocus };
};
