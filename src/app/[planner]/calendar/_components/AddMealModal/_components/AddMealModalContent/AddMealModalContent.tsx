'use client';

import { Button, Modal } from '@mantine/core';

import {
	MealFormProvider,
	newMealValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { MealDateSubtitle } from '#calendar/_components/MealDateSubtitle/MealDateSubtitle';
import { MealForm } from '#calendar/_components/MealForm';
import { addMeal } from '@/_actions/calendar';
import type { MealInput } from '@/_actions/calendar/types';
import { ModalShellHeader } from '@/_components';
import { useIsMobile, useSnackbar } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import classes from './AddMealModalContent.module.css';

type Props = {
	initialDate?: string;
	plannerId: string;
	close: () => void;
};

/**
 * What Add Meal shows while it's open: its header and the meal form. It mounts
 * on each open, so every open starts a fresh form from its own date, and the
 * header reads the picked date from that form.
 */
export function AddMealModalContent({ initialDate, plannerId, close }: Props) {
	const isMobile = useIsMobile();
	const { show } = useSnackbar();
	const form = useMealForm(newMealValues(initialDate));

	// The date that went to the server, so the message matches where the meal now shows.
	const handleSuccess = (saved: MealInput) => {
		close();
		show({
			message: `Added to ${formatDate(saved.date, 'shortWeekdayMonthDay')}`,
		});
	};

	return (
		<MealFormProvider form={form}>
			{isMobile ? (
				<Modal.Header className={classes.phoneHeader}>
					<Button variant="subtle" px={0} justify="flex-start" onClick={close}>
						Cancel
					</Button>
					<Modal.Title fw={700}>Add Meal</Modal.Title>
				</Modal.Header>
			) : (
				<ModalShellHeader
					title="Add Meal"
					below={<MealDateSubtitle date={form.values.date} />}
					onClose={close}
				/>
			)}
			<Modal.Body className={classes.body} p={0}>
				<MealForm
					save={(input) => addMeal({ plannerId, ...input })}
					onSuccess={handleSuccess}
					onCancel={close}
				/>
			</Modal.Body>
		</MealFormProvider>
	);
}
