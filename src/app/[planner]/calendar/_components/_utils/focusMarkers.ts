/**
 * The attributes that mark where focus can land on a calendar list: a meal's
 * card, its Edit and ⋯ buttons, and a day. Whatever puts a marker on the page
 * and whatever looks for it both read the name here, so the two can't drift
 * apart.
 */
export const FOCUS_MARKERS = {
	mealCard: 'data-meal-card',
	editMealButton: 'data-edit-meal-button',
	moreMealButton: 'data-more-meal-button',
	day: 'data-day',
} as const;

export type FocusMarker = keyof typeof FOCUS_MARKERS;
