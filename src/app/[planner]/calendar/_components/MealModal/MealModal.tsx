'use client';

import { useMemo } from 'react';

import { ModalShell } from '@/_components';
import { byId } from '@/_utils/byId';

import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealReadView } from './_components/MealReadView/MealReadView';
import { useMealCloseFocus } from './_hooks/useMealCloseFocus/useMealCloseFocus';

/**
 * Opens with a meal's id and reads the meal from the calendar's meals, so
 * after a save it shows the meal as it is now. Once it has closed, focus goes
 * to the meal on the calendar, wherever it is now.
 */
export function MealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'meal'>) {
	const meals = useCalendarMeals();
	const mealId = data?.mealId ?? null;

	const meal = useMemo(
		() => (mealId === null ? null : (meals.find(byId(mealId)) ?? null)),
		[meals, mealId],
	);

	const { handleClose, onExitTransitionEnd } = useMealCloseFocus(meal, close);

	return (
		<ModalShell
			opened={meal !== null}
			onClose={handleClose}
			// The card that opened the modal may have moved, so focus goes to the meal through the grid instead.
			returnFocus={false}
			onExitTransitionEnd={onExitTransitionEnd}
			centered
			size={680}
			// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
			removeScrollProps={{ removeScrollBar: false }}
		>
			{meal && (
				<MealReadView meal={meal} plannerId={plannerId} onClose={handleClose} />
			)}
		</ModalShell>
	);
}
