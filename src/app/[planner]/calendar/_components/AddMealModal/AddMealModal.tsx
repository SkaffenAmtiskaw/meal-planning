'use client';

import { mealFormModalSize } from '#calendar/_components/MealForm/mealFormModalSize';
import type { MealInput } from '@/_actions/calendar/types';
import { ModalShell } from '@/_components';
import { useIsMobile, useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { AddMealModalContent } from './_components/AddMealModalContent/AddMealModalContent';

// It stays on the page so it can animate open, while what it shows mounts on each open, so every open starts afresh.
export function AddMealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'add_meal'>) {
	const isMobile = useIsMobile();
	const { show } = useSnackbar();

	// The date that went to the server, so the message matches where the meal now shows.
	const handleSuccess = (saved: MealInput) => {
		close();
		show({
			message: `Added to ${formatDate(saved.date, 'shortWeekdayMonthDay')}`,
		});
	};

	return (
		<ModalShell
			opened={data !== null}
			onClose={close}
			{...mealFormModalSize}
			fullScreen={isMobile}
			radius={isMobile ? 0 : undefined}
			// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
			removeScrollProps={{ removeScrollBar: false }}
		>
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
