'use client';

import { useGoToMeal } from '#calendar/_components/_hooks/useGoToMeal/useGoToMeal';
import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { moveMeal } from '@/_actions/calendar';
import {
	useAsyncStatus,
	useModalCheck,
	useSnackbar,
	useUndoBar,
} from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// The button that starts the move, which gets focus back after a move made in a modal, and what sends focus back when × closes the bar for a failed move.
	focusReturn: MealFocusReturn;
};

/**
 * Moves a meal to another day and takes the user to it there, unless a modal
 * is open, which keeps focus and leaves the calendar behind it alone. The
 * outcome goes on the bar: "Moved to …" with Undo, which puts the meal back
 * where it was and takes the user to it, or a red bar if the move fails.
 * Picking the meal's own day does nothing.
 */
export const useMoveMeal = ({ plannerId, meal, focusReturn }: Options) => {
	const move = useAsyncStatus();
	const undoMove = useAsyncStatus();
	const showUndoBar = useUndoBar();
	const { show } = useSnackbar();
	const goToMeal = useGoToMeal();
	const isModalOpen = useModalCheck();
	const keepPlace = useKeepPlace();
	const mealId = meal.id;
	// For the own-day check and focus if the move fails. Undo goes back to the day the server moved the meal from, which the screen may not have shown yet.
	const shownDate = meal.date;

	const moveTo = async (toDate: string) => {
		if (toDate === shownDate) return;

		const result = await move.run(
			() => moveMeal({ plannerId, mealId, toDate }),
			({ fromDate, fromIndex }) => {
				const toMovedMeal = () => {
					// The modal may have opened, or its Move to… button gone, while the move saved, so the button alone can't say whether one is open.
					if (isModalOpen()) {
						focusReturn.buttonRef.current?.focus();
					} else {
						goToMeal({ target: 'card', mealId, date: toDate });
					}
				};
				toMovedMeal();
				showUndoBar({
					message: `Moved to ${formatDate(toDate, 'shortWeekdayMonthDay')}`,
					undo: async (onUndone) => {
						const undone = await undoMove.run(
							() =>
								moveMeal({
									plannerId,
									mealId,
									toDate: fromDate,
									index: fromIndex,
								}),
							onUndone,
						);
						return undone?.ok === true;
					},
					undoneMessage: `Moved back to ${formatDate(fromDate, 'shortWeekdayMonthDay')}`,
					undoFailedMessage: "Couldn't undo the move.",
					origin: focusReturn.buttonRef,
					returnFocus: () =>
						goToMeal({ target: 'card', mealId, date: fromDate }),
					onClose: keepPlace(toDate, toMovedMeal),
				});
			},
		);
		if (!result?.ok) {
			show({
				message: "Couldn't move this meal. Try again.",
				tone: 'failure',
				origin: focusReturn.buttonRef,
				onClose: keepPlace(shownDate, () =>
					focusReturn.returnFocus({
						date: shownDate,
						fallbackDate: shownDate,
					}),
				),
			});
		}
	};

	return { moveTo, moving: move.status === 'loading' };
};
