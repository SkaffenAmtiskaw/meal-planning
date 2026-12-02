'use client';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useCalendarGridFocus } from '#calendar/_hooks/useCalendarGridFocus';
import { deleteMeal } from '@/_actions/calendar';
import { useAsyncStatus, useUndoBar } from '@/_hooks';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Runs in the same update that shows the bar, so whatever showed the meal can close as the bar appears.
	onDeleted: () => void;
};

/**
 * Deletes a meal and puts "Deleted …" with Undo on the bar, naming the meal as
 * the server stored it. Unlike useMoveMeal, a failed delete shows no bar: its
 * error goes back to the caller, for a form's alert.
 */
export const useDeleteMeal = ({ plannerId, meal, onDeleted }: Options) => {
	const deletion = useAsyncStatus();
	const showUndoBar = useUndoBar();
	const { focusMeal } = useCalendarGridFocus();
	const mealId = meal.id;

	const remove = async () => {
		await deletion.run(
			() => deleteMeal({ plannerId, mealId }),
			({ date, meal: stored }) => {
				showUndoBar({
					message: `Deleted ${stored.name}`,
					// Undo comes in Step 2 of Delete a Meal from Edit Mode. Until then it fails, so the bar shows its red state.
					undo: async () => false,
					undoneMessage: `Restored ${stored.name}`,
					undoFailedMessage: "Couldn't undo the delete.",
					// The card is gone until an Undo brings it back, so focus falls back to the meal's day.
					returnFocus: () =>
						focusMeal({ mealId: stored._id, date, fallbackDate: date }),
				});
				onDeleted();
			},
		);
	};

	return {
		deleteMeal: remove,
		deleting: deletion.status === 'loading',
		error: deletion.error,
		reset: deletion.reset,
	};
};
