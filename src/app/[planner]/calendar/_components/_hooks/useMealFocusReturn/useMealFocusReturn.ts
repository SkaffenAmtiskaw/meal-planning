'use client';

import { useRef } from 'react';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';

import type { MealFocusReturn } from './types';

/**
 * Where focus goes after an action that leaves the meal on its day: back to
 * the action's button while it's drawn, else to the meal's card on the
 * calendar. Pass `buttonRef` to the button, or leave it off to always send
 * focus to the card.
 */
export const useMealFocusReturn = (mealId: string): MealFocusReturn => {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const { focusMeal } = useCalendarFocus();

	// React clears the ref once the button is gone, so a set ref means it's still drawn, though it may be scrolled out of sight.
	const returnFocus: MealFocusReturn['returnFocus'] = (date) => {
		if (buttonRef.current) {
			buttonRef.current.focus();
		} else {
			focusMeal({ target: 'card', mealId, date });
		}
	};

	return { buttonRef, returnFocus };
};
