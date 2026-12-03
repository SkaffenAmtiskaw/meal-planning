'use client';

import type { MealInput } from '@/_actions/calendar/types';
import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { AddMealModalContent } from './_components/AddMealModalContent/AddMealModalContent';

// It stays on the page so it can animate open, while what it shows mounts on each open, so every open starts afresh.
export function AddMealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'add_meal'>) {
	const modalProps = useMealFormModalProps();
	const { show } = useSnackbar();

	// The date that went to the server, so the message matches where the meal now shows.
	const handleSuccess = (saved: MealInput) => {
		close();
		show({
			message: `Added to ${formatDate(saved.date, 'shortWeekdayMonthDay')}`,
		});
	};

	return (
		<ModalShell opened={data !== null} onClose={close} {...modalProps}>
			{data !== null && (
				<AddMealModalContent
					initialDate={data.initialDate}
					plannerId={plannerId}
					onSuccess={handleSuccess}
					onCancel={close}
				/>
			)}
		</ModalShell>
	);
}
