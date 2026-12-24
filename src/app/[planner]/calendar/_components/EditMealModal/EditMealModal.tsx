'use client';

import { mealToFormValues } from '#calendar/_components/_hooks/useMealForm';
import { useCalendarMeal } from '#calendar/_hooks/useCalendarMeals';
import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';

import { useGoToMealOnClose } from '../_hooks/useGoToMealOnClose/useGoToMealOnClose';
import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealEditForm } from '../MealEditForm/MealEditForm';

/**
 * Opens straight on the edit form for a meal, by its id, with no read view
 * first. A save closes it with a bar saying so. Once it has closed, the
 * calendar goes to the meal, wherever a save has moved it, with focus on its
 * Edit button.
 */
export function EditMealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'edit_meal'>) {
	const meal = useCalendarMeal(data?.mealId);
	const { handleClose, onExitTransitionEnd } = useGoToMealOnClose({
		mealId: data?.mealId,
		close,
		target: 'editButton',
	});
	const modalProps = useMealFormModalProps();
	const { show } = useSnackbar();

	const handleSaved = () => {
		handleClose();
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
