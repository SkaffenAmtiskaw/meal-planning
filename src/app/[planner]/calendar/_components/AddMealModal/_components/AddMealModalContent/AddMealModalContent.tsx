'use client';

import { Button, Modal } from '@mantine/core';

import {
	MealFormProvider,
	newMealValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import mealFormClasses from '#calendar/_components/MealForm/MealForm.module.css';
import { addMeal } from '@/_actions/calendar';
import type { MealInput } from '@/_actions/calendar/types';
import { ModalShellHeader } from '@/_components';
import { useIsMobile } from '@/_hooks';

import classes from './AddMealModalContent.module.css';

import { AddMealFooter } from '../AddMealFooter/AddMealFooter';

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

	return (
		<MealFormProvider form={form}>
			{isMobile ? (
				<Modal.Header className={classes.phoneHeader}>
					<Button
						variant="subtle"
						px={0}
						justify="flex-start"
						onClick={onCancel}
					>
						Cancel
					</Button>
					<Modal.Title fw={700}>Add Meal</Modal.Title>
				</Modal.Header>
			) : (
				<ModalShellHeader
					title="Add Meal"
					below={<MealDate date={form.values.date} />}
					onClose={onCancel}
				/>
			)}
			<Modal.Body className={mealFormClasses.mealFormBody} p={0}>
				<MealForm
					submit={submit}
					footer={
						<AddMealFooter
							saving={submit.status === 'loading'}
							onCancel={onCancel}
						/>
					}
				/>
			</Modal.Body>
		</MealFormProvider>
	);
}
