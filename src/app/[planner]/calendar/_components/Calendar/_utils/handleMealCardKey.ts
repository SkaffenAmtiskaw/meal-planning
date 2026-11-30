import { byId } from '@/_utils/byId';

import type { useGridTabStop } from '../_hooks/useGridTabStop';

interface Options<Meal extends { id: string }> {
	dayIndex: number;
	// The card that holds the grid's tab stop.
	mealId: string;
	meals: Meal[];
	tabStop: Pick<ReturnType<typeof useGridTabStop>, 'moveTo' | 'drawnMealIds'>;
	onMealClick?: (meal: Meal) => void;
}

/**
 * Handles a key pressed while the grid's tab stop is on one of a day's meal
 * cards: up and down move between the cards the day draws, Enter opens the
 * meal, and Esc goes back to the day.
 */
export function handleMealCardKey<Meal extends { id: string }>(
	e: React.KeyboardEvent<HTMLElement>,
	{ dayIndex, mealId, meals, tabStop, onMealClick }: Options<Meal>,
): void {
	if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
		e.preventDefault();
		// Only a card the day draws can take focus.
		const drawn = tabStop.drawnMealIds(dayIndex);
		const step = e.key === 'ArrowDown' ? 1 : -1;
		const next = drawn[drawn.indexOf(mealId) + step];
		if (next) {
			tabStop.moveTo({ dayIndex, mealId: next }, { focus: true });
		}
	} else if (e.key === 'Enter') {
		e.preventDefault();
		const meal = meals.find(byId(mealId));
		if (meal) {
			onMealClick?.(meal);
		}
	} else if (e.key === 'Escape') {
		e.preventDefault();
		tabStop.moveTo({ dayIndex }, { focus: true });
	}
}
