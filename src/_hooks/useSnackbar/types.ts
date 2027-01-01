import type { RefObject } from 'react';

// A button on the bar. Once pressed, it shows it's working until another message replaces its own.
export interface SnackbarAction {
	label: string;
	// Always ends by showing a message, whether it worked or failed. Otherwise the button would show it's working until × is pressed.
	run: () => Promise<void>;
}

// The page's focus step for ×. The bar runs it only while the bar is on the page, and otherwise keeps focus in the layer it's in.
export type SnackbarClose = () => void;

// The button that made the change. The bar sends focus back to it if it's in the layer the bar is in. Left out when the button is never left in one.
type SnackbarOrigin = RefObject<HTMLElement | null>;

// One message for the bar at the bottom of the screen.
export type SnackbarMessage = {
	message: string;
	origin?: SnackbarOrigin;
	/**
	 * The page's focus step after a pressed button's result, when this message replaces the bar whose button the user
	 * pressed and has no button to take focus. The bar runs it only if the message is drawn on the page, and otherwise
	 * keeps focus in the layer it's in. Left out, focus on the page stays where it is.
	 */
	returnFocus?: () => void;
} & (
	| {
			// A failure is red, read out at once, and stays until it's closed or replaced.
			tone: 'failure';
			action?: SnackbarAction;
			// Required on any message with a ×, so × never leaves a keyboard user with no place on the page. Never runs when the bar is replaced.
			onClose: SnackbarClose;
	  }
	| {
			// A success with a button also stays until it's closed or replaced.
			tone?: 'success';
			action: SnackbarAction;
			onClose: SnackbarClose;
	  }
	| {
			// A success with no button goes on its own, so it has no ×.
			tone?: 'success';
			action?: undefined;
			onClose?: undefined;
	  }
);

// A confirmation with Undo.
export interface UndoBar {
	message: string;
	// Puts the change back, calling `onUndone` once it has, and resolves to whether it worked.
	undo: (onUndone: () => void) => Promise<boolean>;
	// Shown once the Undo has worked, such as "Moved back to Thu, Sep 24".
	undoneMessage: string;
	// Shown in red with Try again when the Undo fails.
	undoFailedMessage: string;
	origin?: SnackbarOrigin;
	// The page's focus step once the Undo has worked.
	returnFocus: () => void;
	// The page's focus step when × closes the bar while the change still stands.
	onClose: SnackbarClose;
}

export interface SnackbarContextValue {
	// A new message replaces the one showing.
	show: (message: SnackbarMessage) => void;
}

export type ShownMessage = SnackbarMessage & {
	id: number;
	// Whether focus has to be placed once it's drawn, after a press on the message before it. Its own button takes focus if it has one.
	takeFocus: boolean;
};

/**
 * Where the bar sits in the layer it's in. `fixed` pins it to the bottom of the
 * screen. `in-flow` makes it the next item in the box's layout, for a box that
 * moves as it opens: its transform would place a fixed bar against the box.
 */
export type SnackbarPlacement = 'fixed' | 'in-flow';

export interface SnackbarProps {
	// Set only where the message shows, since several bars can be in the page at once.
	barRef: RefObject<HTMLDivElement | null> | undefined;
	shown: ShownMessage | null;
	// Whether this is the message's first showing. Only then does a screen reader read it out, and only then can its button take focus.
	announce: boolean;
	// Whether the message's button is working.
	busy: boolean;
	onPress: () => void;
	onDismiss: () => void;
}
