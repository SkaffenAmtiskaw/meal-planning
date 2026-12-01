'use client';

import { Modal } from '@mantine/core';

import {
	MealFormProvider,
	mealToFormValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import mealFormClasses from '#calendar/_components/MealForm/MealForm.module.css';
import { updateMeal } from '@/_actions/calendar';
import { ModalShellHeader } from '@/_components';

import type { NoteDraft } from '../MealReadView/_hooks/useOpenNote/types';
import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { withNoteDraft } from './_utils/withNoteDraft';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	// The note being typed in the read view when editing began.
	noteDraft: NoteDraft | null;
	onSuccess: () => void;
	onCancel: () => void;
};

/**
 * Edit mode: the meal form, filled with the meal as it is and any note being
 * typed, under an "Edit Meal" header that follows the form's date. It mounts
 * each time editing begins, so the form starts from the meal as it is then.
 */
export function MealEditForm({
	meal,
	plannerId,
	noteDraft,
	onSuccess,
	onCancel,
}: Props) {
	const form = useMealForm(withNoteDraft(mealToFormValues(meal), noteDraft));
	const submit = useMealFormSubmit(
		(input) => updateMeal({ plannerId, mealId: meal.id, ...input }),
		onSuccess,
	);

	return (
		<MealFormProvider form={form}>
			<ModalShellHeader
				title="Edit Meal"
				below={<MealDate date={form.values.date} />}
				onClose={onCancel}
			/>
			<Modal.Body className={mealFormClasses.mealFormBody} p={0}>
				<MealForm
					submit={submit}
					footer={
						<MealEditFooter
							saving={submit.status === 'loading'}
							onCancel={onCancel}
						/>
					}
					autoFocusDate
				/>
			</Modal.Body>
		</MealFormProvider>
	);
}
