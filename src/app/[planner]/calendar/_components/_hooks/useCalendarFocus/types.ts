// What a focus request wants to land on first: the meal's card, or its card's Edit or ⋯ button.
export type MealFocusTargetKind = 'card' | 'editButton' | 'moreButton';

// A meal to send focus to: its target, else its day.
export type MealFocusRequest = {
	target: MealFocusTargetKind;
	mealId: string;
	date: string;
};

// The calendar view on screen, which decides where a focus request lands.
export type CalendarFocusView = {
	focusMeal: (request: MealFocusRequest) => void;
	// Takes an ISO date.
	focusDay: (date: string) => void;
	// Whether the user can see the day with this ISO date, by the view's own idea of showing a day.
	isDayOnScreen: (date: string) => boolean;
	// Focuses the calendar's selected day where it is, without scrolling.
	focusSelectedDay: () => void;
};

// Something to do with the view that's on screen once the calendar has redrawn.
export type CalendarFocusStep = (view: CalendarFocusView) => void;

export type CalendarFocusValue = {
	// Sends focus to the meal once the render after this call is done.
	focusMeal: (request: MealFocusRequest) => void;
	// Sends focus to the day with this ISO date once the render after this call is done.
	focusDay: (date: string) => void;
	// Whether the view on screen shows the day with this ISO date now. False while there's no view.
	isDayOnScreen: (date: string) => boolean;
	// Sends focus at once to the day the calendar is on, without scrolling. It takes no date, since a caller can outlive the one it knew.
	focusSelectedDay: () => void;
	// Runs the step once the render after this call is done, after any step already waiting. Only for this folder's hooks, so each way of moving focus has a name.
	afterRedraw: (step: CalendarFocusStep) => void;
	// Registers the view on screen, and returns the function that removes it.
	register: (view: CalendarFocusView) => () => void;
};
