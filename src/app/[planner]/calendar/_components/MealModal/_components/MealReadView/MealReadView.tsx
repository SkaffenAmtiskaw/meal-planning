'use client';

import { Modal } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { MealModalDishList } from './_components/MealModalDishList/MealModalDishList';
import { MealModalHeader } from './_components/MealModalHeader/MealModalHeader';
import { MealReadFooter } from './_components/MealReadFooter/MealReadFooter';
import type { NoteDraft } from './_hooks/useOpenNote/types';
import { useOpenNote } from './_hooks/useOpenNote/useOpenNote';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onClose: () => void;
	// Gets the note being typed, so editing starts with it.
	onEdit: (noteDraft: NoteDraft | null) => void;
	// True when the view comes back from edit mode.
	focusEdit: boolean;
};

/**
 * The header belongs to the view, not the frame, so a view swapped into the
 * same modal brings its own header. The open note is held here rather than in
 * the dish list, so the text typed into it can be handed on.
 */
export const MealReadView = ({
	meal,
	plannerId,
	onClose,
	onEdit,
	focusEdit,
}: Props) => {
	const note = useOpenNote(meal.dishes);

	return (
		<>
			<MealModalHeader meal={meal} onClose={onClose} />
			<Modal.Body px="lg" pt="lg" pb="md">
				<MealModalDishList meal={meal} plannerId={plannerId} note={note} />
			</Modal.Body>
			<MealReadFooter
				meal={meal}
				plannerId={plannerId}
				onEdit={() => onEdit(note.draft)}
				focusEdit={focusEdit}
			/>
		</>
	);
};
