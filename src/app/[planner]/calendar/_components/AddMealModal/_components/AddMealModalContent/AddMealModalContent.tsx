'use client';

import { Modal } from '@mantine/core';

import {
	MealFormProvider,
	newMealValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { addMeal } from '@/_actions/calendar';
import type { MealInput } from '@/_actions/calendar/types';
import { ModalShellHeader, PhoneModalHeader } from '@/_components';
import { useIsMobile } from '@/_hooks';

import { AddMealFooter } from '../AddMealFooter/AddMealFooter';
import { AddMealPhoneFooter } from '../AddMealPhoneFooter/AddMealPhoneFooter';

type Props = {
	initialDate?: string;
	plannerId: string;
	onSuccess: (saved: MealInput) => void;
	onCancel: () => void;
};

/**
 * What Add Meal shows while it's open: its header and the meal form. It mounts
 * on each open, so every open starts a fresh form from its own date, and the
 * header reads the picked date from that form.
 */
export function AddMealModalContent({
	initialDate,
	plannerId,
	onSuccess,
	onCancel,
}: Props) {
	const isMobile = useIsMobile();
	const form = useMealForm(newMealValues(initialDate));
	const submit = useMealFormSubmit(
		(input) => addMeal({ plannerId, ...input }),
		onSuccess,
	);
	const saving = submit.status === 'loading';

	return (
		<MealFormProvider form={form}>
			{isMobile ? (
				<PhoneModalHeader title="Add Meal" onCancel={onCancel} />
			) : (
				<ModalShellHeader
					title="Add Meal"
					below={<MealDate date={form.values.date} />}
					onClose={onCancel}
				/>
			)}
			<Modal.Body p={0}>
				<MealForm
					onSubmit={submit.onSubmit}
					error={submit.error}
					footer={
						isMobile ? (
							<AddMealPhoneFooter saving={saving} />
						) : (
							<AddMealFooter saving={saving} onCancel={onCancel} />
						)
					}
				/>
			</Modal.Body>
		</MealFormProvider>
	);
}
