import type { DateTime } from 'luxon';

import { useToday } from '@/_hooks';

import type {
	DayKeyboardProps,
	MealKeyboardProps,
	MonthGridMeal,
} from './types';

import { useRovingGridFocus } from '../_hooks/useRovingGridFocus';
import { handleMealCardKey } from '../_utils/handleMealCardKey';

interface UseMonthGridKeyboardOptions {
	days: DateTime[];
	mealsByDate: Map<string, MonthGridMeal[]>;
	onMealClick?: (meal: MonthGridMeal) => void;
	selectedDate: DateTime;
}

interface UseMonthGridKeyboardResult {
	getDayProps: (dayIndex: number) => DayKeyboardProps;
	getMealProps: (dayIndex: number, mealId: string) => MealKeyboardProps;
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
	const { stop, moveTo } = tabStop;

	const dayMeals = (dayIndex: number) =>
		mealsByDate.get(days[dayIndex].toISODate() as string) ?? [];

	const handleDayKeyDown =
		(dayIndex: number) => (e: React.KeyboardEvent<HTMLElement>) => {
			if (stop?.mealId && stop.dayIndex === dayIndex) {
				handleMealCardKey(e, {
					dayIndex,
					mealId: stop.mealId,
					meals: dayMeals(dayIndex),
					tabStop,
					onMealClick,
				});
				return;
			}

			if (e.key === 'Enter') {
				e.preventDefault();
				const meals = dayMeals(dayIndex);
				if (meals.length === 1) {
					onMealClick?.(meals[0]);
				} else if (meals.length > 1) {
					moveTo({ dayIndex, mealId: meals[0].id }, { focus: true });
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

	const getMealProps = (
		dayIndex: number,
		mealId: string,
	): MealKeyboardProps => ({
		tabIndex: tabStop.mealTabIndex(mealId),
		ref: tabStop.mealRef(dayIndex, mealId),
	});

	return {
		getDayProps,
		getMealProps,
	};
}
