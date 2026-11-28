import { z } from 'zod';

// A dish's note as a form sends it. Trimmed, so a note of only spaces is no note.
export const zDishNoteInput = z.string().trim();
