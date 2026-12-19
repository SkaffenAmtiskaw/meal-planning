import type { DateTime } from 'luxon';

import { useToday } from '@/_hooks';

import type { MonthGridMeal } from './types';

import type { DayKeyboardProps, ItemKeyboardProps } from '../_hooks/types';
import type { useGridTabStop } from '../_hooks/useGridTabStop';
import { useRovingGridFocus } from '../_hooks/useRovingGridFocus';
import { handleDayItemKey } from '../_utils/handleDayItemKey';

interface UseMonthGridKeyboardOptions {
	days: DateTime[];
	mealsByDate: Map<string, MonthGridMeal[]>;
	onMealClick?: (meal: MonthGridMeal) => void;
	selectedDate: DateTime;
}

interface UseMonthGridKeyboardResult {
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

	// The tab stop starts on today when it's in the grid, so there's none until today is known.
	if (!today) return null;

	const todayIndex = days.findIndex((d) => d.hasSame(today, 'day'));
	if (todayIndex !== -1) return todayIndex;

	return days.findIndex((d) => d.hasSame(selectedDate, 'month'));
}

export function useMonthGridKeyboard(
	options: UseMonthGridKeyboardOptions,
): UseMonthGridKeyboardResult {
	const { days, mealsByDate, onMealClick, selectedDate } = options;

	const { today } = useToday();
	const initialFocusIndex = computeInitialFocusIndex(days, selectedDate, today);
	const { tabStop, getDayProps: getRovingDayProps } = useRovingGridFocus({
		days,
		initialFocusIndex,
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

			if (e.key === 'Enter') {
				e.preventDefault();
				const meals = dayMeals(dayIndex);
				if (meals.length === 1) {
					onMealClick?.(meals[0]);
				} else if (meals.length > 1) {
					moveTo({ dayIndex, itemId: meals[0].id }, { focus: true });
				}
				return;
			}

			getRovingDayProps(dayIndex).onKeyDown(e);
		};

	const getDayProps = (dayIndex: number): DayKeyboardProps => ({
		...getRovingDayProps(dayIndex),
		onClick: () => moveTo({ dayIndex }, { focus: false }),
		onKeyDown: handleDayKeyDown(dayIndex),
	});

	return {
		getDayProps,
		getItemProps: tabStop.itemProps,
		tabStop,
	};
}
