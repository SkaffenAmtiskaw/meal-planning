'use client';

import { useCallback, useMemo } from 'react';

import { MonthMealCard } from './MonthMealCard';

import { MonthGrid } from '../Calendar';
import { useCalendarModal } from '../CalendarModal';
import type { MonthGridMeal, MonthGridProps } from '../Calendar';
import { useCalendarMeals } from '../../_hooks/useCalendarMeals';

export function MealCalendar() {
	const { open } = useCalendarModal();
	const meals = useCalendarMeals();

	const mealMap = useMemo(
		() => new Map(meals.map((meal) => [meal.id, meal])),
		[meals],
	);

	const openMeal = useCallback(
		(mealId: string) => open('meal', { mealId }),
		[open],
	);

	const handleMealClick = useCallback(
		(meal: MonthGridMeal) => openMeal(meal.id),
		[openMeal],
	);

	const renderMeal = useCallback(
		(
			meal: MonthGridMeal,
			props: Parameters<NonNullable<MonthGridProps['renderMeal']>>[1],
		) => {
			const calendarMeal = mealMap.get(meal.id);
			if (!calendarMeal) return null;

			return (
				<MonthMealCard
					meal={calendarMeal}
					tabIndex={props.tabIndex}
					ref={props.ref}
					onClick={() => openMeal(meal.id)}
				/>
			);
		},
		[mealMap, openMeal],
	);

	return (
		<MonthGrid
			meals={meals}
			renderMeal={renderMeal}
			onMealClick={handleMealClick}
		/>
	);
}
