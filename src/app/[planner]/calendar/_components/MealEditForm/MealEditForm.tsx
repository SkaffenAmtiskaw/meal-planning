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
import type { MealInput } from '@/_actions/calendar/types';
import {
	ConfirmModal,
	ModalShellHeader,
	PhoneModalHeader,
} from '@/_components';
import { useCloseOverride, useDiscardConfirm, useIsMobile } from '@/_hooks';

import { DeleteMealButton } from './_components/DeleteMealButton/DeleteMealButton';
import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { MealEditPhoneFooter } from './_components/MealEditPhoneFooter/MealEditPhoneFooter';
import { useMealEditActions } from './_hooks/useMealEditActions/useMealEditActions';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	// What the form starts from. Changes are still tracked against the meal as stored.
	initialValues: MealValues;
	// Gets the meal as it was saved, which the calendar may not show yet.
	onSuccess: (saved: MealInput) => void;
	onCancel: () => void;
	// Runs once the meal is deleted, with no discard question, since Undo brings the meal back as last saved.
	onDeleted: () => void;
};

/**
 * The meal form for editing a stored meal, under an "Edit Meal" header that
 * follows the form's date. It mounts each time editing begins, so the form
 * starts afresh from the values it's given. Every way out asks first while the
 * form differs from the stored meal. A phone's sheet has Cancel in its top bar
 * and Delete meal at the end of its scroll, and no field takes focus, so the
 * keyboard doesn't open over the form.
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
	useCloseOverride(true, requestLeave);
	const isMobile = useIsMobile();

	const date = <MealDate date={form.values.date} />;

	return (
		<MealFormProvider form={form}>
			{isMobile ? (
				<PhoneModalHeader
					title="Edit Meal"
					below={date}
					onCancel={requestLeave}
				/>
			) : (
				<ModalShellHeader
					title="Edit Meal"
					below={date}
					onClose={requestLeave}
				/>
			)}
			<Modal.Body p={0}>
				<MealForm
					onSubmit={actions.save}
					error={actions.error}
					end={
						isMobile ? (
							<DeleteMealButton
								variant="white-outline"
								size="md"
								fullWidth
								running={actions.running}
								onDelete={actions.remove}
							/>
						) : undefined
					}
					footer={
						isMobile ? (
							<MealEditPhoneFooter
								changed={changed}
								canSave={canSave}
								running={actions.running}
							/>
						) : (
							<MealEditFooter
								changed={changed}
								canSave={canSave}
								running={actions.running}
								onCancel={requestLeave}
								onDelete={actions.remove}
							/>
						)
					}
					autoFocusDate={!isMobile}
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
