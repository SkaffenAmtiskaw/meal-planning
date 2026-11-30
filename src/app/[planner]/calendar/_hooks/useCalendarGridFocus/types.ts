// A meal to send focus to: its card, else its day, else the fallback day.
export type MealFocusTarget = {
	mealId: string;
	date: string;
	fallbackDate: string;
};

// What the calendar grid on screen can focus. Each reports whether it found its target there.
export type GridFocus = {
	focusMeal: (mealId: string) => boolean;
	focusDay: (date: string) => boolean;
};

export type CalendarGridFocusValue = {
	// Sends focus to the meal once the render after this call is done.
	focusMeal: (target: MealFocusTarget) => void;
	// Registers the grid on screen, and returns the function that removes it.
	register: (grid: GridFocus) => () => void;
};
