'use client';

import { useMemo, useRef } from 'react';

import { ModalShell } from '@/_components';

import classes from './MealModal.module.css';

import {
	type MealFocusTarget,
	useCalendarGridFocus,
} from '../../_hooks/useCalendarGridFocus';
import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealReadView } from './_components/MealReadView/MealReadView';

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
	const { focusMeal } = useCalendarGridFocus();
	const mealId = data?.mealId ?? null;

	const meal = useMemo(
		() =>
			mealId === null
				? null
				: (meals.find((calendarMeal) => calendarMeal.id === mealId) ?? null),
		[meals, mealId],
	);

	// Where focus goes once the modal closes: the meal where it is now, falling back on its date when this open began.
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

	return (
		<ModalShell
			opened={meal !== null}
			onClose={handleClose}
			// The card that opened the modal may have moved, so focus goes to the meal through the grid instead.
			returnFocus={false}
			// Mantine's focus trap holds focus until the box has closed.
			onExitTransitionEnd={() => {
				if (closing.current) {
					focusMeal(closing.current);
				}
				closing.current = null;
			}}
			centered
			size={680}
			// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
			removeScrollProps={{ removeScrollBar: false }}
			classNames={{ header: classes.header }}
		>
			{meal && (
				<MealReadView meal={meal} plannerId={plannerId} onClose={handleClose} />
			)}
		</ModalShell>
	);
}
