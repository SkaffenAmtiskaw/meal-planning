/**
 * The attributes that mark where focus can land on a calendar list: a meal's
 * card, its Edit button and a day. Whatever puts a marker on the page and
 * whatever looks for it both read the name here, so the two can't drift apart.
 */
export const FOCUS_MARKERS = {
	mealCard: 'data-meal-card',
	editMealButton: 'data-edit-meal-button',
	day: 'data-day',
} as const;

export type FocusMarker = keyof typeof FOCUS_MARKERS;

/** The selector for the element carrying `marker` with this value, such as a meal's id or a day's ISO date. */
export const markerSelector = (marker: FocusMarker, value: string): string =>
	`[${FOCUS_MARKERS[marker]}="${value}"]`;
