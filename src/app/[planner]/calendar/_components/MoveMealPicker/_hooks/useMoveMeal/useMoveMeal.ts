'use client';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import type { MealFocusRequest } from '#calendar/_hooks/useCalendarFocus';
import { moveMeal } from '@/_actions/calendar';
import { useAsyncStatus, useSnackbar, useUndoBar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

type Options = {
	plannerId: string;
	// The meal as the screen shows it.
	meal: CalendarMeal;
	// Where focus goes once the meal moves and when the bar's button goes away: the meal's day, and the day it just left.
	returnFocus: (days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>) => void;
};

/**
 * Moves a meal to another day and puts the outcome on the bar: "Moved to …"
 * with Undo, which puts the meal back where it was, or a red bar if the move
 * fails. Picking the meal's own day does nothing.
 */
export const useMoveMeal = ({ plannerId, meal, returnFocus }: Options) => {
	const move = useAsyncStatus();
	const undoMove = useAsyncStatus();
	const showUndoBar = useUndoBar();
	const { show } = useSnackbar();
	const mealId = meal.id;
	// For the own-day check and focus if the move fails. Undo goes back to the day the server moved the meal from, which the screen may not have shown yet.
	const shownDate = meal.date;

	const moveTo = async (toDate: string) => {
		if (toDate === shownDate) return;

		const result = await move.run(
			() => moveMeal({ plannerId, mealId, toDate }),
			({ fromDate, fromIndex }) => {
				returnFocus({ date: toDate, fallbackDate: fromDate });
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
					returnFocus: (undone) =>
						returnFocus(
							undone
								? { date: fromDate, fallbackDate: toDate }
								: { date: toDate, fallbackDate: fromDate },
						),
				});
			},
		);
		if (!result?.ok) {
			show({
				message: "Couldn't move this meal. Try again.",
				tone: 'failure',
				returnFocus: () =>
					returnFocus({ date: shownDate, fallbackDate: shownDate }),
			});
		}
	};

	return { moveTo, moving: move.status === 'loading' };
};
