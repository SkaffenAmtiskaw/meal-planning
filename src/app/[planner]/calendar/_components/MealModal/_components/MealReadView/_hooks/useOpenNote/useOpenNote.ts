'use client';

import { useState } from 'react';

import { byId } from '@/_utils/byId';

import type { OpenNote } from './types';

type NoteState = { dishId: string | null; open: boolean; text: string };

/**
 * The dish whose note is being edited and the text typed into it, as `draft`,
 * or null. Opening one dish's note closes any other, and the note closes once
 * its dish is no longer in `dishes`, whatever removed it.
 *
 * `closedDishId` is the dish whose note just closed, until another opens, so
 * focus can go back to where the note was opened.
 */
export const useOpenNote = (
	dishes: ReadonlyArray<{ _id: string }>,
): OpenNote => {
	const [note, setNote] = useState<NoteState>({
		dishId: null,
		open: false,
		text: '',
	});
	const inList = note.dishId !== null && dishes.some(byId(note.dishId));

	return {
		draft:
			note.open && inList && note.dishId !== null
				? { dishId: note.dishId, text: note.text }
				: null,
		closedDishId: !note.open && inList ? note.dishId : null,
		openNote: (dishId, text) => setNote({ dishId, open: true, text }),
		setText: (text) => setNote((current) => ({ ...current, text })),
		closeNote: () => setNote((current) => ({ ...current, open: false })),
	};
};
