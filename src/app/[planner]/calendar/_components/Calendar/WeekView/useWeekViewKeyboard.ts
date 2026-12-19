import type { DateTime } from 'luxon';

import { useToday } from '@/_hooks';

import type { WeekViewMeal } from './types';

import type { DayKeyboardProps, ItemKeyboardProps } from '../_hooks/types';
import { useGridTabStop } from '../_hooks/useGridTabStop';
import { handleDayItemKey } from '../_utils/handleDayItemKey';

interface UseWeekViewKeyboardOptions {
	days: DateTime[];
	mealsByDate: Map<string, WeekViewMeal[]>;
	selectedDate: DateTime;
}

interface UseWeekViewKeyboardResult {
	getDayProps: (dayIndex: number) => DayKeyboardProps;
	getItemProps: (dayIndex: number, itemId: string) => ItemKeyboardProps;
	// The grid's tab stop, for the grid to hook into the calendar's focus handling.
	tabStop: ReturnType<typeof useGridTabStop>;
}

function computeInitialFocusIndex(
	days: DateTime[],
	selectedDate: DateTime,
	today: DateTime | null,
): number | null {
	if (days.length === 0) {
		throw new Error('days array cannot be empty');
	}

	// The tab stop starts on today when it's in the week, so there's none until today is known.
	if (!today) return null;

	const todayIndex = days.findIndex((d) => d.hasSame(today, 'day'));
	if (todayIndex !== -1) return todayIndex;

	const selectedIndex = days.findIndex((d) => d.hasSame(selectedDate, 'day'));
	return selectedIndex !== -1 ? selectedIndex : 0;
}

export function useWeekViewKeyboard(
	options: UseWeekViewKeyboardOptions,
): UseWeekViewKeyboardResult {
	const { days, mealsByDate, selectedDate } = options;

	const { today } = useToday();
	const tabStop = useGridTabStop({
		days,
		initialFocusIndex: computeInitialFocusIndex(days, selectedDate, today),
	});
	const { moveTo } = tabStop;

	const dayMeals = (dayIndex: number) =>
		mealsByDate.get(days[dayIndex].toISODate() as string) ?? [];

	const handleDayKeyDown =
		(dayIndex: number) => (e: React.KeyboardEvent<HTMLElement>) => {
			// Where the key was pressed decides, not the tab stop, because a screen reader can focus an item without moving the stop.
			const itemId = tabStop.drawnItemAt(e.target as Node);
			if (itemId) {
				handleDayItemKey(e, { dayIndex, itemId, tabStop });
				return;
			}

			if (e.key === 'ArrowRight') {
				e.preventDefault();
				if (dayIndex < days.length - 1) {
					moveTo({ dayIndex: dayIndex + 1 }, { focus: true });
				}
			} else if (e.key === 'ArrowLeft') {
				e.preventDefault();
				if (dayIndex > 0) {
					moveTo({ dayIndex: dayIndex - 1 }, { focus: true });
				}
			} else if (e.key === 'ArrowDown' || e.key === 'Enter') {
				e.preventDefault();
				const meals = dayMeals(dayIndex);
				if (meals.length > 0) {
					moveTo({ dayIndex, itemId: meals[0].id }, { focus: true });
				}
			}
		};

	const getDayProps = (dayIndex: number): DayKeyboardProps => ({
		tabIndex: tabStop.dayTabIndex(dayIndex),
		onClick: () => moveTo({ dayIndex }, { focus: true }),
		onKeyDown: handleDayKeyDown(dayIndex),
		ref: tabStop.dayRef(dayIndex),
	});

	return {
		getDayProps,
		getItemProps: tabStop.itemProps,
		tabStop,
	};
}
