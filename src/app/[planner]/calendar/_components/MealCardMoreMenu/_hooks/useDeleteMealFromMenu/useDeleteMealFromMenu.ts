'use client';

import {
	useCalendarFocus,
	useFocusIfLost,
} from '#calendar/_components/_hooks/useCalendarFocus';
import { useDeleteMeal } from '#calendar/_components/_hooks/useDeleteMeal';
import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useSnackbar } from '@/_hooks';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
};

/**
 * Deletes a meal from its card's ⋯ menu. A delete that saves shows "Deleted …"
 * with Undo, and sends a user who was still on the card to the meal's day,
 * since the card and its ⋯ are gone. A failed delete keeps the card and shows
 * a red bar, so the menu can be used to try again.
 */
export const useDeleteMealFromMenu = ({ plannerId, meal }: Options) => {
	const { focusMeal } = useCalendarFocus();
	const focusIfLost = useFocusIfLost();
	const { show } = useSnackbar();
	const keepPlace = useKeepPlace();

	const { deleteMeal } = useDeleteMeal({
		plannerId,
		meal,
		onDeleted: () =>
			focusIfLost({ target: 'card', mealId: meal.id, date: meal.date }),
	});

	const remove = async () => {
		const result = await deleteMeal();
		if (!result?.ok) {
			show({
				message: "Couldn't delete this meal. Try again.",
				tone: 'failure',
				onClose: keepPlace(meal.date, () =>
					focusMeal({
						target: 'moreButton',
						mealId: meal.id,
						date: meal.date,
					}),
				),
			});
		}
	};

	return { deleteMeal: remove };
};
