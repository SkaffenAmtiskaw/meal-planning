// What a drawn meal card spreads on, so it can hold the grid's tab stop and take focus.
export interface MealKeyboardProps {
	tabIndex: 0 | -1;
	ref: React.RefCallback<HTMLElement>;
}

export interface RovingGridFocusDayProps {
	tabIndex: 0 | -1;
	onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
	ref: (el: HTMLElement | null) => void;
}
