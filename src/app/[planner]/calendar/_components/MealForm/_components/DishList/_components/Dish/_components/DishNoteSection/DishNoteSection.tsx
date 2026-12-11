'use client';

import type { Ref } from 'react';

import { Stack, Textarea } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';
import { SectionLabel } from '@/_components';

type Props = {
	// The note field, so the caller can put the cursor in the note.
	noteRef: Ref<HTMLTextAreaElement>;
};

// The NOTE part of a dish's panel, bound to the dish's note in the meal's values.
export const DishNoteSection = ({ noteRef }: Props) => {
	const { index } = useDish();
	const form = useMealFormContext();

	return (
		<Stack gap={6}>
			<SectionLabel>Note</SectionLabel>
			<Textarea
				ref={noteRef}
				aria-label="Note"
				placeholder="Prep reminders, swaps, what to buy…"
				autosize
				minRows={3}
				{...form.getInputProps(`dishes.${index}.note`)}
			/>
		</Stack>
	);
};
