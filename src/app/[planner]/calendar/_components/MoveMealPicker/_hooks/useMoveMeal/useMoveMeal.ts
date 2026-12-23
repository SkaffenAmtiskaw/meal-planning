'use client';

import { useKeepPlace } from '#calendar/_components/_hooks/useKeepPlace/useKeepPlace';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { moveMeal } from '@/_actions/calendar';
import { useAsyncStatus, useSnackbar, useUndoBar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// The bar sends focus back to its button if that's in the open modal. On the page, its `returnFocus` sends focus to the meal once it moves, once Undo has moved it back and when × closes the bar with the meal's day on screen: the meal's day, and the day it just left.
	focusReturn: MealFocusReturn;
};

/**
 * Moves a meal to another day and puts the outcome on the bar: "Moved to …"
 * with Undo, which puts the meal back where it was, or a red bar if the move
 * fails. Picking the meal's own day does nothing.
 */
export const useMoveMeal = ({ plannerId, meal, focusReturn }: Options) => {
	const move = useAsyncStatus();
	const undoMove = useAsyncStatus();
	const showUndoBar = useUndoBar();
	const { show } = useSnackbar();
	const keepPlace = useKeepPlace();
	const mealId = meal.id;
	// For the own-day check and focus if the move fails. Undo goes back to the day the server moved the meal from, which the screen may not have shown yet.
	const shownDate = meal.date;

	const moveTo = async (toDate: string) => {
		if (toDate === shownDate) return;

		const result = await move.run(
			() => moveMeal({ plannerId, mealId, toDate }),
			({ fromDate, fromIndex }) => {
				const toMovedMeal = () =>
					focusReturn.returnFocus({ date: toDate, fallbackDate: fromDate });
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
						focusReturn.returnFocus({ date: fromDate, fallbackDate: toDate }),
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
