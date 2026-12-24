'use client';

import { useState } from 'react';

import { mealToFormValues } from '#calendar/_components/_hooks/useMealForm';
import { useCalendarMeal } from '#calendar/_hooks/useCalendarMeals';
import { ModalShell } from '@/_components';
import { useEditMode, useSnackbar } from '@/_hooks';

import { useGoToMealOnClose } from '../_hooks/useGoToMealOnClose/useGoToMealOnClose';
import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import type { CalendarModalFrameProps } from '../CalendarModal/types';
import { MealEditForm } from '../MealEditForm/MealEditForm';
import { MealReadView } from './_components/MealReadView/MealReadView';
import type { NoteDraft } from './_components/MealReadView/types';
import { withNoteDraft } from './_utils/withNoteDraft';

const readViewProps = {
	size: 680,
	// Keeps the page's scroll bar, so the calendar behind doesn't shift sideways when the modal opens.
	removeScrollProps: { removeScrollBar: false },
};

/**
 * Opens with a meal's id and reads the meal from the calendar's meals, so
 * after a save it shows the meal as it is now. Once it has closed, the calendar
 * goes to the meal, wherever a save has moved it, with focus on its card.
 */
export function MealModal({
	data,
	close,
	plannerId,
}: CalendarModalFrameProps<'meal'>) {
	const meal = useCalendarMeal(data?.mealId);

	const { handleClose, onExitTransitionEnd } = useGoToMealOnClose({
		mealId: data?.mealId,
		close,
		target: 'card',
	});
	const mealFormModalProps = useMealFormModalProps();
	const [editing, { enterEditing, exitEditing }] = useEditMode();
	const { show } = useSnackbar();
	const [noteDraft, setNoteDraft] = useState<NoteDraft | null>(null);
	const [backFromEditing, setBackFromEditing] = useState(false);

	const startEditing = (draft: NoteDraft | null) => {
		setNoteDraft(draft);
		enterEditing();
	};

	const stopEditing = () => {
		exitEditing();
		setBackFromEditing(true);
	};

	const handleSaved = () => {
		stopEditing();
		show({ message: 'Changes saved.' });
	};

	// Once the box has faded out, so the next meal opened shows its read view without the box changing as this one closes.
	const handleExitTransitionEnd = () => {
		exitEditing();
		setBackFromEditing(false);
		onExitTransitionEnd();
	};

	return (
		<ModalShell
			opened={meal !== null}
			onClose={handleClose}
			// The card that opened the modal may have moved, so focus goes to the meal through the calendar instead.
			returnFocus={false}
			onExitTransitionEnd={handleExitTransitionEnd}
			centered
			{...(editing ? mealFormModalProps : readViewProps)}
		>
			{meal &&
				(editing ? (
					<MealEditForm
						meal={meal}
						plannerId={plannerId}
						initialValues={withNoteDraft(mealToFormValues(meal), noteDraft)}
						onSuccess={handleSaved}
						onCancel={stopEditing}
						// The frame's own close skips the discard question, and clearing the open meal keeps Undo from opening the modal again.
						onDeleted={handleClose}
					/>
				) : (
					<MealReadView
						meal={meal}
						plannerId={plannerId}
						onClose={handleClose}
						onEdit={startEditing}
						focusEdit={backFromEditing}
					/>
				))}
		</ModalShell>
	);
}
