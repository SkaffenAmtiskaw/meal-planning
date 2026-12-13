import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';

import { markerSelector } from './markerSelector';
import type { FocusMarker } from './types';

// The marker each kind of meal target carries on the page.
const TARGET_MARKERS: Record<MealFocusTargetKind, FocusMarker> = {
	card: 'mealCard',
	editButton: 'editMealButton',
	moreButton: 'moreMealButton',
};

// The selector for a meal's card, or its card's Edit or ⋯ button.
export const mealTargetSelector = (
	kind: MealFocusTargetKind,
	mealId: string,
): string => markerSelector(TARGET_MARKERS[kind], mealId);
