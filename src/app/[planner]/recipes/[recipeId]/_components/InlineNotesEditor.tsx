'use client';

import { Text, Textarea } from '@mantine/core';

import { updateRecipeNotes } from '@/_actions/library';

import { InlineEditor } from './InlineEditor';

type Props = {
	plannerId: string;
	recipeId: string;
	notes: string | undefined;
};

export const InlineNotesEditor = ({ plannerId, recipeId, notes }: Props) => (
	<InlineEditor
		label="Notes"
		testIdPrefix="notes"
		value={notes ?? ''}
		save={(draft) => updateRecipeNotes({ plannerId, recipeId, notes: draft })}
		renderField={(draft, setDraft) => (
			<Textarea
				autosize
				data-testid="notes-textarea"
				minRows={3}
				onChange={(e) => setDraft(e.currentTarget.value)}
				value={draft}
			/>
		)}
	>
		<Text data-testid="notes">{notes}</Text>
	</InlineEditor>
);
