'use client';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { useDeleteMeal } from '#calendar/_components/_hooks/useDeleteMeal';
import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useSnackbar } from '@/_hooks';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Sends focus back to ⋯, which is still drawn after a failed delete.
	returnFocus: MealFocusReturn['returnFocus'];
};

/**
 * Deletes a meal from its card's ⋯ menu. A delete that saves shows "Deleted …"
 * with Undo and sends focus to the meal's day, since its card and ⋯ are gone.
 * A failed delete keeps the card and shows a red bar, so the menu can be used
 * to try again, and focus goes back to ⋯.
 */
export const useDeleteMealFromMenu = ({
	plannerId,
	meal,
	returnFocus,
}: Options) => {
	const { focusMeal } = useCalendarFocus();
	const { show } = useSnackbar();
	const keepPlace = useKeepPlace();
	const backToMoreButton = () =>
		returnFocus({ date: meal.date, fallbackDate: meal.date });

	const { deleteMeal } = useDeleteMeal({
		plannerId,
		meal,
		/**
		 * This runs before the card is drawn away, so ⋯ would still take focus
		 * and then lose it with the card. The focus service waits for that
		 * render, and with no card left it lands on the meal's day.
		 */
		onDeleted: () =>
			focusMeal({
				target: 'card',
				mealId: meal.id,
				date: meal.date,
				fallbackDate: meal.date,
			}),
	});

	const remove = async () => {
		const result = await deleteMeal();
		if (!result?.ok) {
			show({
				message: "Couldn't delete this meal. Try again.",
				tone: 'failure',
				onClose: keepPlace(meal.date, backToMoreButton),
			});
			backToMoreButton();
		}
	};

	return { deleteMeal: remove };
};
