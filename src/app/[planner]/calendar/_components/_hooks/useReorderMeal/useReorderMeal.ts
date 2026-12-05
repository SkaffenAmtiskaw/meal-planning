'use client';

import type { MealNeighbours } from '#calendar/_components/_utils/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useCalendarFocus } from '#calendar/_hooks/useCalendarFocus';
import { reorderMeal } from '@/_actions/calendar';
import type { ReorderDirection } from '@/_actions/calendar/types';
import { useAnnounce, useAsyncStatus, useSnackbar } from '@/_hooks';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// The meals its menu offered to move it past.
	neighbours: MealNeighbours;
};

/**
 * Moves a meal one place up or down its day. A move that saves shows no bar,
 * since the card's new place says it worked, and a screen reader hears where
 * it went. A failed move leaves the card where it was and shows a red bar.
 * Either way focus goes to the card's ⋯ through the focus service, which
 * waits for the list to redraw, because a focused card moved in the page can
 * lose its focus.
 */
export const useReorderMeal = ({ plannerId, meal, neighbours }: Options) => {
	const save = useAsyncStatus();
	const { show } = useSnackbar();
	const announce = useAnnounce();
	const { focusMeal } = useCalendarFocus();
	const focusMoreButton = () =>
		focusMeal({
			target: 'moreButton',
			mealId: meal.id,
			date: meal.date,
			fallbackDate: meal.date,
		});

	const reorder = async (direction: ReorderDirection) => {
		/**
		 * The neighbour the menu showed is the one the meal passed: if the day
		 * had changed, the save would have refused the move.
		 */
		const passed =
			direction === 'up'
				? `before ${neighbours.before?.name}`
				: `after ${neighbours.after?.name}`;
		const result = await save.run(
			() => reorderMeal({ plannerId, mealId: meal.id, direction }),
			() => {
				announce(`Moved ${meal.name} ${passed}`);
				focusMoreButton();
			},
		);
		if (!result?.ok) {
			show({
				message: "Couldn't move this meal. Try again.",
				tone: 'failure',
				returnFocus: focusMoreButton,
			});
			// An item closing the menu leaves focus alone, so focus is sent back at once too.
			focusMoreButton();
		}
	};

	return { reorder, reordering: save.status === 'loading' };
};
