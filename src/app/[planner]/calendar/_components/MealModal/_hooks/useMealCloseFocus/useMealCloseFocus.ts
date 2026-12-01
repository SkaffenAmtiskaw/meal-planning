'use client';

import { useRef } from 'react';

import {
	type MealFocusTarget,
	useCalendarGridFocus,
} from '#calendar/_hooks/useCalendarGridFocus';

type Meal = { id: string; date: string };

/**
 * Sends focus to the meal on the calendar once the modal has closed, wherever
 * the meal is now, falling back on its date when this open began. Pass
 * `handleClose` as the modal's close and `onExitTransitionEnd` to its box,
 * because Mantine's focus trap holds focus until the box has closed.
 */
export const useMealCloseFocus = (meal: Meal | null, close: () => void) => {
	const { focusMeal } = useCalendarGridFocus();

	const focusTarget = useRef<MealFocusTarget | null>(null);
	focusTarget.current = meal && {
		mealId: meal.id,
		date: meal.date,
		fallbackDate:
			focusTarget.current?.mealId === meal.id
				? focusTarget.current.fallbackDate
				: meal.date,
	};
	const closing = useRef<MealFocusTarget | null>(null);

	const handleClose = () => {
		closing.current = focusTarget.current;
		close();
	};

	const onExitTransitionEnd = () => {
		if (closing.current) {
			focusMeal(closing.current);
		}
		closing.current = null;
	};

	return { handleClose, onExitTransitionEnd };
};
