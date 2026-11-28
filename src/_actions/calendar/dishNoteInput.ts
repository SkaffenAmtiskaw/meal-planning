import { z } from 'zod';

// A dish's note as a form sends it. Trimmed, and a note of only spaces is no note.
export const zDishNoteInput = z
	.string()
	.trim()
	.transform((note) => note || undefined);
