'use client';

import { useLayoutEffect, useRef } from 'react';

import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';
import { useGoToMeal } from '#calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { useCalendarMeals } from '#calendar/_hooks/useCalendarMeals';
import { byId } from '@/_utils/byId';

type Options = {
	// The meal the modal is open on, or undefined while it's closed.
	mealId: string | undefined;
	close: () => void;
	// What gets focus on the meal once the calendar has gone to it.
	target: MealFocusTargetKind;
};

/**
 * For a modal about one meal: takes the user to the meal once the modal has
 * closed, on the day the meal is on by then, or the day it was last on if it
 * was deleted. The calendar behind the modal stays put until then. If the meal
 * leaves the calendar while the modal is open, it closes the modal, so an Undo
 * that brings the meal back doesn't open it again. Pass `handleClose` as the
 * modal's close, and `onExitTransitionEnd` to its box, because Mantine's focus
 * trap holds focus until the box has closed.
 */
export const useGoToMealOnClose = ({ mealId, close, target }: Options) => {
	const goToMeal = useGoToMeal();
	const meals = useCalendarMeals();

	/**
	 * Read as the modal closes and once it has closed, because a move or an Undo
	 * can finish while it fades out, and Mantine calls the `onExitTransitionEnd`
	 * from the render where the close began. An effect writes the ref, because
	 * React doesn't allow writing one during render. A layout effect, so the ref
	 * is current before a click can close the modal.
	 */
	const latest = useRef({ mealId, meals });
	const closing = useRef<{ id: string; lastDate: string } | null>(null);

	const handleClose = () => {
		const { mealId: openId, meals } = latest.current;
		const meal = openId !== undefined && meals.find(byId(openId));
		// A save that finishes late closes the modal again with no meal open, which mustn't lose the meal it closed on.
		if (meal) {
			closing.current = { id: meal.id, lastDate: meal.date };
		}
		close();
	};

	useLayoutEffect(() => {
		const mealIsGone = mealId !== undefined && !meals.some(byId(mealId));
		if (mealIsGone) {
			// Before the ref is updated, so the close still finds the meal, on the day it was last on.
			handleClose();
		}
		latest.current = { mealId, meals };
	});

	const onExitTransitionEnd = () => {
		if (closing.current) {
			const { id, lastDate } = closing.current;
			const meal = latest.current.meals.find(byId(id));
			goToMeal({ target, mealId: id, date: meal?.date ?? lastDate });
		}
		closing.current = null;
	};

	return { handleClose, onExitTransitionEnd };
};
