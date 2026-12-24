import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';
import type { CalendarMeal } from '#calendar/_components/Calendar';

import type { FOCUS_MARKERS } from './focusMarkers';

export type FocusMarker = keyof typeof FOCUS_MARKERS;

// The meals on either side of a meal in its day. A meal at either end of its day has no neighbour on that side.
export type MealNeighbours = {
	before?: CalendarMeal;
	after?: CalendarMeal;
};

interface DishLinkTarget {
	href: string;
	// A link that leaves the app, which opens in a new tab.
	external: boolean;
}

// One reading of a dish's source, so its mark, its name's link and its source line agree.
export type ShownDishSource =
	| { kind: 'saved'; link: DishLinkTarget; text: string }
	| { kind: 'reference'; link?: DishLinkTarget; text: string }
	| { kind: 'none' };

export type DishSourceKind = ShownDishSource['kind'];

// What a view can focus when it answers a focus request.
export type MealFocusLookups = {
	// Reports whether the view draws the target, so focus can go to the meal's day if it doesn't.
	focusMealTarget: (kind: MealFocusTargetKind, mealId: string) => boolean;
	focusDay: (date: string) => void;
};
