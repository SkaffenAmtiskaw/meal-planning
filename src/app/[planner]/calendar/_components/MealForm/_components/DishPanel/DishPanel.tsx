'use client';

import type { Ref } from 'react';

import { SimpleGrid, Stack, Textarea } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';
import { SectionLabel } from '@/_components';

import classes from './DishPanel.module.css';

import { useDish } from '../../_hooks/useDish';
import { DishRecipeSection } from '../DishRecipeSection/DishRecipeSection';

type Props = {
	// The note field, so the row can focus it when the note chip opens the panel.
	noteRef: Ref<HTMLTextAreaElement>;
};

/**
 * A dish's expand panel: its recipe and its note, side by side when the panel
 * has room for both and stacked when it doesn't, as on a phone or in a narrow
 * desktop window. The panel's own width decides, because the Dishes column
 * narrows with the window while the window can still be desktop-wide.
 */
export const DishPanel = ({ noteRef }: Props) => {
	const { index } = useDish();
	const form = useMealFormContext();

	return (
		<SimpleGrid
			type="container"
			cols={{ base: 1, '28em': 2 }}
			className={classes.root}
		>
			<DishRecipeSection />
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
		</SimpleGrid>
	);
};
