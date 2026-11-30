import type { PauseHandlers } from '@/_hooks/usePausableTimeout';

// A button on the bar. It shows it's working until `run` settles.
export interface SnackbarAction {
	label: string;
	run: () => Promise<void>;
}

/** One message for the bar at the bottom of the screen. */
export interface SnackbarMessage {
	message: string;
	// A failure is red, read out at once, and stays until it's closed or replaced.
	tone?: 'success' | 'failure';
	// How long a success stays, in milliseconds. 4 seconds unless set.
	duration?: number;
	action?: SnackbarAction;
	/**
	 * Where focus goes when × closes the bar, or when this message replaces the bar whose button the user pressed and
	 * has no button to take focus. Left out there, focus goes where the pressed message said.
	 */
	returnFocus?: () => void;
}

/** A confirmation with Undo, for useUndoBar. */
export interface UndoBar {
	message: string;
	// Puts the change back, calling `onUndone` once it has, and resolves to whether it worked.
	undo: (onUndone: () => void) => Promise<boolean>;
	// Shown once the Undo has worked, such as "Moved back to Thu, Sep 24".
	undoneMessage: string;
	// Shown in red with Try again when the Undo fails.
	undoFailedMessage: string;
	// Where focus goes when the bar's button goes away, told whether the change was undone.
	returnFocus: (undone: boolean) => void;
}

export interface SnackbarContextValue {
	// A new message replaces the one showing.
	show: (message: SnackbarMessage) => void;
}

export type SlotId = string;

export interface ShownMessage extends SnackbarMessage {
	id: number;
	// The slot that read it out. Unset until the render that first draws it commits.
	shownIn?: SlotId;
	// Whether its button takes focus over from the button pressed on the message before it.
	takeFocus: boolean;
}

export interface SnackbarProps {
	shown: ShownMessage | null;
	// Whether the message goes in the live regions, so a screen reader reads it out.
	announce: boolean;
	pause: PauseHandlers;
	onPress: () => Promise<void>;
	onDismiss: () => void;
}

export interface SnackbarSlotContextValue {
	// Adds a slot as the innermost one, and gives back its removal.
	register: (id: SlotId) => () => void;
	slotProps: (id: SlotId) => SnackbarProps;
}
