'use client';

import { useMemo } from 'react';

import { ModalShell } from '@/_components';

import classes from './MealModal.module.css';

import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealReadView } from './_components/MealReadView/MealReadView';

// Opens with a meal's id and reads the meal from the calendar's meals, so after a save it shows the meal as it is now.
export function MealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'meal'>) {
	const meals = useCalendarMeals();
	const mealId = data?.mealId ?? null;

	const meal = useMemo(
		() =>
			mealId === null
				? null
				: (meals.find((calendarMeal) => calendarMeal.id === mealId) ?? null),
		[meals, mealId],
	);

	return (
		<ModalShell
			opened={meal !== null}
			onClose={close}
			centered
			size={680}
			// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
			removeScrollProps={{ removeScrollBar: false }}
			classNames={{ header: classes.header }}
		>
			{meal && (
				<MealReadView meal={meal} plannerId={plannerId} onClose={close} />
			)}
		</ModalShell>
	);
}
