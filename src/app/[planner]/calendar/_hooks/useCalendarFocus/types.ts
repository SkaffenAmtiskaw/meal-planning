// What a focus request wants to land on first: the meal's card, or its card's Edit button.
export type MealFocusTargetKind = 'card' | 'editButton';

// A meal to send focus to: its target, else its day, else the fallback day.
export type MealFocusRequest = {
	target: MealFocusTargetKind;
	mealId: string;
	date: string;
	fallbackDate: string;
};

// What the calendar view on screen can focus. Each reports whether it found its target there.
export type CalendarFocusView = {
	focusMealCard: (mealId: string) => boolean;
	focusEditButton: (mealId: string) => boolean;
	focusDay: (date: string) => boolean;
};

export type CalendarFocusValue = {
	// Sends focus to the meal once the render after this call is done.
	focusMeal: (request: MealFocusRequest) => void;
	// Registers the view on screen, and returns the function that removes it.
	register: (view: CalendarFocusView) => () => void;
};
