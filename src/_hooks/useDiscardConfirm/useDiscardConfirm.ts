'use client';

import { useDisclosure } from '@mantine/hooks';

/**
 * For a form that asks before throwing away edits. `requestLeave` leaves at
 * once when there's nothing to lose, and otherwise opens the question.
 * `confirmProps` goes on a `ConfirmModal`, whose confirm leaves and whose
 * cancel keeps the edits.
 */
export const useDiscardConfirm = (changed: boolean, onLeave: () => void) => {
	const [opened, { open, close }] = useDisclosure(false);

	const requestLeave = () => (changed ? open() : onLeave());

	const onConfirm = () => {
		close();
		onLeave();
	};

	return { requestLeave, confirmProps: { opened, onConfirm, onClose: close } };
};
