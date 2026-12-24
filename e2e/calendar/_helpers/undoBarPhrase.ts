/**
 * What a screen reader says as a bar with Undo appears. It runs the message, the F6 hint and the buttons together.
 * It ignores styling, so it says the hint even while the hint is hidden.
 */
export const undoBarPhrase = (message: string) =>
	`polite: ${message}pressF6UndoClose`;
