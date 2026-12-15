'use client';

import { mealToFormValues } from '#calendar/_components/_hooks/useMealForm';
import { useCalendarMeal } from '#calendar/_hooks/useCalendarMeals';
import type { MealInput } from '@/_actions/calendar/types';
import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';

import { useMealCloseFocus } from '../_hooks/useMealCloseFocus/useMealCloseFocus';
import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealEditForm } from '../MealEditForm/MealEditForm';

/**
 * Opens straight on the edit form for a meal, by its id, with no read view
 * first. A save closes it with a bar saying so. Once it has closed, focus goes
 * to the meal's Edit button on the day it was saved to. Cancel, delete and the
 * box's own close send it to the meal's day as it is now.
 */
export function EditMealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'edit_meal'>) {
	const meal = useCalendarMeal(data?.mealId);
	const { handleClose, closeAfterSave, onExitTransitionEnd } =
		useMealCloseFocus(meal, close, 'editButton');
	const modalProps = useMealFormModalProps();
	const { show } = useSnackbar();

	const handleSaved = (saved: MealInput) => {
		closeAfterSave(saved.date);
		show({ message: 'Changes saved.' });
	};

	return (
		<ModalShell
			opened={meal !== null}
			onClose={handleClose}
			// The card that opened it may have moved, so focus goes to the meal's Edit button through the calendar instead.
			returnFocus={false}
			onExitTransitionEnd={onExitTransitionEnd}
			{...modalProps}
		>
			{meal && (
				<MealEditForm
					meal={meal}
					plannerId={plannerId}
					initialValues={mealToFormValues(meal)}
					onSuccess={handleSaved}
					onCancel={handleClose}
					// The frame's own close skips the discard question, and clearing the open meal keeps Undo from opening the form again.
					onDeleted={handleClose}
				/>
			)}
		</ModalShell>
	);
}
