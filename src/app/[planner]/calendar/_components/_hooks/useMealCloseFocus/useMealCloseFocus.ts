'use client';

import { useLayoutEffect, useRef } from 'react';

import {
	type MealFocusRequest,
	type MealFocusTargetKind,
	useCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';

export type Meal = { id: string; date: string };

/**
 * Sends focus to the meal's card or Edit button on the calendar once the modal
 * has closed, else to the meal's day, else to the day it was on when this open
 * began. Pass `handleClose` as the modal's close,
 * `closeAfterSave` to a save that may have moved the meal, and
 * `onExitTransitionEnd` to its box, because Mantine's focus trap holds focus
 * until the box has closed.
 */
export const useMealCloseFocus = (
	meal: Meal | null,
	close: () => void,
	target: MealFocusTargetKind,
) => {
	const { focusMeal } = useCalendarFocus();

	/**
	 * Read when the modal closes, so the meal as last drawn is used. An effect
	 * writes the ref, because React doesn't allow writing one during render. A
	 * layout effect, so the ref is current before a click can close the modal.
	 */
	const request = useRef<MealFocusRequest | null>(null);
	useLayoutEffect(() => {
		request.current = meal && {
			target,
			mealId: meal.id,
			date: meal.date,
			fallbackDate:
				request.current?.mealId === meal.id
					? request.current.fallbackDate
					: meal.date,
		};
	});
	const closing = useRef<MealFocusRequest | null>(null);

	// Takes nothing, so a click handler can be handed it without its event being read as a day.
	const handleClose = () => {
		closing.current = request.current;
		close();
	};

	// The save's day is passed in, because the meal on hand may not show it yet when the save reports success.
	const closeAfterSave = (savedDate: string) => {
		closing.current = request.current && {
			...request.current,
			date: savedDate,
		};
		close();
	};

	const onExitTransitionEnd = () => {
		if (closing.current) {
			focusMeal(closing.current);
		}
		closing.current = null;
	};

	return { handleClose, closeAfterSave, onExitTransitionEnd };
};
