'use client';

import { useState } from 'react';

type Handlers = {
	openNote: (dishId: string) => void;
	closeNote: () => void;
};

type NoteState = { dishId: string | null; open: boolean };

/**
 * The dish whose note is being edited, or null. Follows useEditMode's shape.
 * Opening one dish's note closes any other, and the note closes once its dish
 * is no longer in `dishes`, whatever removed it.
 *
 * The third value is the dish whose note just closed, until another opens. Its
 * button was gone while the note was open, so it takes focus as it comes back,
 * and a keyboard user keeps their place.
 */
export const useOpenNote = (
	dishes: ReadonlyArray<{ _id: string }>,
): [string | null, Handlers, string | null] => {
	const [note, setNote] = useState<NoteState>({ dishId: null, open: false });
	const inList = dishes.some((dish) => dish._id === note.dishId);

	return [
		note.open && inList ? note.dishId : null,
		{
			openNote: (dishId) => setNote({ dishId, open: true }),
			closeNote: () => setNote((current) => ({ ...current, open: false })),
		},
		!note.open && inList ? note.dishId : null,
	];
};
