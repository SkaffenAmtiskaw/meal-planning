'use client';

import { useRef } from 'react';

import {
	type MealFocusRequest,
	type MealFocusTargetKind,
	useCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';

type Meal = { id: string; date: string };

/**
 * Sends focus to the meal's card or Edit button on the calendar once the modal
 * has closed, wherever the meal is now, falling back on its day and then its
 * date when this open began. Pass `handleClose` as the modal's close and
 * `onExitTransitionEnd` to its box, because Mantine's focus trap holds focus
 * until the box has closed.
 */
export const useMealCloseFocus = (
	meal: Meal | null,
	close: () => void,
	target: MealFocusTargetKind,
) => {
	const { focusMeal } = useCalendarFocus();

	const request = useRef<MealFocusRequest | null>(null);
	request.current = meal && {
		target,
		mealId: meal.id,
		date: meal.date,
		fallbackDate:
			request.current?.mealId === meal.id
				? request.current.fallbackDate
				: meal.date,
	};
	const closing = useRef<MealFocusRequest | null>(null);

	const handleClose = () => {
		closing.current = request.current;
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
