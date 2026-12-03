'use client';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useCalendarModal } from '#calendar/_hooks/useCalendarModal';

import { FOCUS_MARKERS } from '../../_utils/focusMarkers';

type EditMealButtonProps = {
	onClick: () => void;
	'aria-label': string;
} & Record<(typeof FOCUS_MARKERS)['editMealButton'], string>;

/**
 * The props of a meal's Edit button, which opens the Edit Meal form for it.
 * Each button is named for its meal, so a screen reader tells the cards'
 * buttons apart, and carries a marker that focus can find the button by
 * after the card moves to another day.
 */
export function useEditMealButtonProps(
	meal: CalendarMeal,
): EditMealButtonProps {
	const { open } = useCalendarModal();

	return {
		onClick: () => open('edit_meal', { mealId: meal.id }),
		'aria-label': `Edit ${meal.name}`,
		[FOCUS_MARKERS.editMealButton]: meal.id,
	};
}
