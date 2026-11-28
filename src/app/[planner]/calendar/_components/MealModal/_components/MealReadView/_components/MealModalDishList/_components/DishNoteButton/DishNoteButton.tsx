'use client';

import { PillButton } from '@/_components';

type Props = {
	hasNote: boolean;
	onClick: () => void;
	autoFocus?: boolean;
};

// "Edit note" with a solid outline while the dish has a note, otherwise "Add note", dashed.
export const DishNoteButton = ({ hasNote, onClick, autoFocus }: Props) => (
	<PillButton
		variant={hasNote ? 'outline' : 'dashed'}
		onClick={onClick}
		autoFocus={autoFocus}
	>
		{hasNote ? 'Edit note' : 'Add note'}
	</PillButton>
);
