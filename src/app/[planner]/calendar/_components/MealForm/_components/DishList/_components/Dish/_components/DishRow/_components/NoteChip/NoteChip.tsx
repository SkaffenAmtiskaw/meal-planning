'use client';

import { PillButton } from '@/_components';

import classes from './NoteChip.module.css';

type Props = {
	hasNote: boolean;
	onTogglePanel: () => void;
};

// "Add note", dashed, until the dish has a note, then "Note". Opens or closes the dish's panel.
export const NoteChip = ({ hasNote, onTogglePanel }: Props) => (
	<PillButton
		variant={hasNote ? 'outline' : 'dashed'}
		className={classes.root}
		onClick={onTogglePanel}
	>
		{hasNote ? 'Note' : 'Add note'}
	</PillButton>
);
