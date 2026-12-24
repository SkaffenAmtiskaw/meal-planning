/**
 * What's heard after a day is picked for the meal, without its Move to…
 * button. The picker hands focus back to Move to… while the move saves, and
 * whether the reader reads it before focus moves on depends on timing.
 */
export const afterMoveTo = (phrases: string[], meal: string) =>
	phrases.filter((phrase) => !phrase.startsWith(`button, Move to…, ${meal}`));
