'use client';

import { Modal } from '@mantine/core';

import {
	hasMealChanges,
	hasRequiredFields,
	MealFormProvider,
	type MealValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { ConfirmModal, ModalShellHeader } from '@/_components';
import { useCloseLayer, useDiscardConfirm } from '@/_hooks';

import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { useMealEditActions } from './_hooks/useMealEditActions/useMealEditActions';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	// What the form starts from. Changes are still tracked against the meal as stored.
	initialValues: MealValues;
	onSuccess: () => void;
	onCancel: () => void;
	// Runs once the meal is deleted, with no discard question, since Undo brings the meal back as last saved.
	onDeleted: () => void;
};

/**
 * The meal form for editing a stored meal, under an "Edit Meal" header that
 * follows the form's date. It mounts each time editing begins, so the form
 * starts afresh from the values it's given. Every way out asks first while the
 * form differs from the stored meal.
 */
export function MealEditForm({
	meal,
	plannerId,
	initialValues,
	onSuccess,
	onCancel,
	onDeleted,
}: Props) {
	const form = useMealForm(initialValues);
	const actions = useMealEditActions({
		plannerId,
		meal,
		onSaved: onSuccess,
		onDeleted,
	});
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
					onSubmit={actions.save}
					error={actions.error}
					footer={
						<MealEditFooter
							changed={changed}
							canSave={canSave}
							running={actions.running}
							onCancel={requestLeave}
							onDelete={actions.remove}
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
