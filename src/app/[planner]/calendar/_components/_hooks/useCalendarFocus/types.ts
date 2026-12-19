// What a focus request wants to land on first: the meal's card, or its card's Edit or ⋯ button.
export type MealFocusTargetKind = 'card' | 'editButton' | 'moreButton';

// A meal to send focus to: its target, else its day, else the fallback day.
export type MealFocusRequest = {
	target: MealFocusTargetKind;
	mealId: string;
	date: string;
	fallbackDate: string;
};

// The calendar view on screen, which decides where a focus request lands.
export type CalendarFocusView = {
	focusMeal: (request: MealFocusRequest) => void;
	// Takes an ISO date.
	focusDay: (date: string) => void;
};

export type CalendarFocusValue = {
	// Sends focus to the meal once the render after this call is done.
	focusMeal: (request: MealFocusRequest) => void;
	// Sends focus to the day with this ISO date once the render after this call is done.
	focusDay: (date: string) => void;
	// Registers the view on screen, and returns the function that removes it.
	register: (view: CalendarFocusView) => () => void;
};
