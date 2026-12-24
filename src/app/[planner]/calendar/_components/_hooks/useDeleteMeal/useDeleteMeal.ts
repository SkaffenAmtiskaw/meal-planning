'use client';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { useGoToMeal } from '#calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { deleteMeal, restoreMeal } from '@/_actions/calendar';
import { useAsyncStatus, useUndoBar } from '@/_hooks';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Runs in the same update that shows the bar, so whatever showed the meal can close or move focus as the bar appears.
	onDeleted: () => void;
};

/**
 * Deletes a meal and puts "Deleted …" with Undo on the bar, naming the meal as
 * the server stored it, since the screen may show edits that weren't saved.
 * Undo puts that stored copy back in its old place and takes the user to it,
 * or shows a red bar with Try again if it fails. A failed delete shows no bar,
 * because each caller shows the failure where its delete was started, so the
 * delete's result and error go back to the caller.
 */
export const useDeleteMeal = ({ plannerId, meal, onDeleted }: Options) => {
	const deletion = useAsyncStatus();
	const restoration = useAsyncStatus();
	const showUndoBar = useUndoBar();
	const { focusMeal } = useCalendarFocus();
	const goToMeal = useGoToMeal();
	const keepPlace = useKeepPlace();
	const mealId = meal.id;

	const remove = () =>
		deletion.run(
			() => deleteMeal({ plannerId, mealId }),
			({ date, index, meal: stored }) => {
				showUndoBar({
					message: `Deleted ${stored.name}`,
					undo: async (onUndone) => {
						const restored = await restoration.run(
							() => restoreMeal({ plannerId, date, index, meal: stored }),
							onUndone,
						);
						return restored?.ok === true;
					},
					undoneMessage: `Restored ${stored.name}`,
					undoFailedMessage: "Couldn't undo the delete.",
					returnFocus: () =>
						goToMeal({ target: 'card', mealId: stored._id, date }),
					// The meal has no card while the delete stands, so focus falls back to its day.
					onClose: keepPlace(date, () =>
						focusMeal({
							target: 'card',
							mealId: stored._id,
							date,
							fallbackDate: date,
						}),
					),
				});
				onDeleted();
			},
		);

	return {
		deleteMeal: remove,
		deleting: deletion.status === 'loading',
		error: deletion.error,
		reset: deletion.reset,
	};
};
