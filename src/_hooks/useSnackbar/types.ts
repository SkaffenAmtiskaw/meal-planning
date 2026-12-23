import type { RefObject } from 'react';

import type { PauseHandlers } from '@/_hooks/usePausableTimeout';

// A button on the bar. It shows it's working until `run` settles.
export interface SnackbarAction {
	label: string;
	run: () => Promise<void>;
}

// The page's focus step for ×. The bar runs it only with no modal open, and otherwise keeps focus in the modal.
export type SnackbarClose = () => void;

// The button that made the change. The bar sends focus back to it if it's in the open modal. Left out when the button is never left in one.
type SnackbarOrigin = RefObject<HTMLElement | null>;

// One message for the bar at the bottom of the screen.
export type SnackbarMessage = {
	message: string;
	// How long a success stays, in milliseconds. 4 seconds unless set.
	duration?: number;
	action?: SnackbarAction;
	origin?: SnackbarOrigin;
	/**
	 * The page's focus step after a pressed button's result, when this message replaces the bar whose button the user
	 * pressed and has no button to take focus. The bar runs it only with no modal open, and otherwise keeps focus in the
	 * modal. Left out, focus on the page stays where it is.
	 */
	returnFocus?: () => void;
} & (
	| {
			// A failure is red, read out at once, and stays until it's closed or replaced.
			tone: 'failure';
			// Never runs when the bar times out or is replaced. Required, since a red bar always has a ×.
			onClose: SnackbarClose;
	  }
	| {
			tone?: 'success';
			onClose?: SnackbarClose;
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
	// The layer that read it out, or null for the page. Unset until the render that first draws it commits.
	shownIn?: string | null;
	// Whether its button takes focus over from the button pressed on the message before it.
	takeFocus: boolean;
};

export interface SnackbarProps {
	// Set only where the message shows, since several bars can be in the page at once.
	barRef: RefObject<HTMLDivElement | null> | undefined;
	shown: ShownMessage | null;
	// Whether the message goes in the live regions, so a screen reader reads it out.
	announce: boolean;
	pause: PauseHandlers;
	onPress: () => Promise<void>;
	onDismiss: () => void;
}
