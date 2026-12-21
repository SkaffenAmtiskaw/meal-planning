import type { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';

import type { useGridTabStop } from './useGridTabStop';

type GridTabStop = Pick<
	ReturnType<typeof useGridTabStop>,
	'moveTo' | 'drawnMealDay'
>;

/**
 * Lets code outside a calendar grid send focus to a meal's card or a day in
 * that grid, by moving the grid's tab stop there. A meal the grid doesn't show
 * leaves focus on its day, else on the day it came from. A grid draws only the
 * days it shows, so each day it draws counts as on screen.
 */
export function useGridFocusTargets(
	tabStop: GridTabStop,
	days: DateTime[],
	selectedDate: DateTime,
): void {
	const indexOfDay = (date: string | null): number =>
		days.findIndex((day) => day.toISODate() === date);

	const focusDay = (date: string): boolean => {
		const dayIndex = indexOfDay(date);
		if (dayIndex !== -1) {
			tabStop.moveTo({ dayIndex }, { focus: true });
		}
		return dayIndex !== -1;
	};

	useRegisterCalendarFocus({
		focusMeal: (request) =>
			focusMealOrDay(
				{
					focusMealTarget: (kind, mealId) => {
						// The grids draw only the card, with no buttons on it.
						const dayIndex =
							kind === 'card' ? tabStop.drawnMealDay(mealId) : undefined;
						if (dayIndex !== undefined) {
							tabStop.moveTo({ dayIndex, itemId: mealId }, { focus: true });
						}
						return dayIndex !== undefined;
					},
					focusDay,
				},
				request,
			),
		focusDay,
		isDayOnScreen: (date) => indexOfDay(date) !== -1,
		// A grid is drawn around the selected day, so it always has it.
		focusSelectedDay: () =>
			tabStop.moveTo(
				{ dayIndex: indexOfDay(selectedDate.toISODate()) },
				{ focus: true, preventScroll: true },
			),
	});
}
