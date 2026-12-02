'use client';

import { Modal } from '@mantine/core';

import {
	hasMealChanges,
	hasRequiredFields,
	MealFormProvider,
	mealToFormValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { useDeleteMeal } from '#calendar/_hooks/useDeleteMeal';
import { updateMeal } from '@/_actions/calendar';
import type { MealInput } from '@/_actions/calendar/types';
import { ConfirmModal, ModalShellHeader } from '@/_components';
import { useCloseLayer, useDiscardConfirm } from '@/_hooks';

import type { NoteDraft } from '../MealReadView/types';
import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { withNoteDraft } from './_utils/withNoteDraft';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	// The note being typed in the read view when editing began.
	noteDraft: NoteDraft | null;
	onSuccess: () => void;
	onCancel: () => void;
	// Runs once the meal is deleted, with no discard question, since Undo brings the meal back as last saved.
	onDeleted: () => void;
};

/**
 * Edit mode: the meal form, filled with the meal as it is and any note being
 * typed, under an "Edit Meal" header that follows the form's date. It mounts
 * each time editing begins, so the form starts from the meal as it is then.
 * Every way out asks first while the form differs from the stored meal.
 */
export function MealEditForm({
	meal,
	plannerId,
	noteDraft,
	onSuccess,
	onCancel,
	onDeleted,
}: Props) {
	const form = useMealForm(withNoteDraft(mealToFormValues(meal), noteDraft));
	const submit = useMealFormSubmit(
		(input) => updateMeal({ plannerId, mealId: meal.id, ...input }),
		onSuccess,
	);
	const removal = useDeleteMeal({ plannerId, meal, onDeleted });
	// Starting either action clears the other's error, so the alert shows whichever failed last.
	const error = removal.error ?? submit.error;
	const save = (input: MealInput) => {
		removal.reset();
		submit.onSubmit(input);
	};
	const remove = () => {
		submit.reset();
		removal.deleteMeal();
	};
	const running =
		submit.status === 'loading' ? 'save' : removal.deleting ? 'delete' : null;
	const changed = hasMealChanges(form.values, meal);
	const canSave = changed && hasRequiredFields(form.values);
	const { requestLeave, confirmProps } = useDiscardConfirm(changed, onCancel);
	useCloseLayer(true, requestLeave);

	return (
		<MealFormProvider form={form}>
			<ModalShellHeader
				title="Edit Meal"
				below={<MealDate date={form.values.date} />}
				onClose={requestLeave}
			/>
			<Modal.Body p={0}>
				<MealForm
					onSubmit={save}
					error={error}
					footer={
						<MealEditFooter
							changed={changed}
							canSave={canSave}
							running={running}
							onCancel={requestLeave}
							onDelete={remove}
						/>
					}
					autoFocusDate
				/>
			</Modal.Body>
			<ConfirmModal
				{...confirmProps}
				title="Discard your changes to this meal?"
				message={`Your edits to ${meal.name} haven't been saved.`}
				cancelButtonText="Keep editing"
				confirmButtonText="Discard changes"
			/>
		</MealFormProvider>
	);
}
