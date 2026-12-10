'use client';

import type { Ref } from 'react';

import { Stack, Textarea } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';
import { SectionLabel } from '@/_components';

import { useDish } from '../../_hooks/useDish';

type Props = {
	// The note field, so the dish can focus it when the note chip opens the panel.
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
