'use client';

import { Modal } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { ActionBar } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

import { MoveMealButton } from '../MoveMealButton/MoveMealButton';
import { MealModalDishList } from './_components/MealModalDishList/MealModalDishList';
import { MealModalHeader } from './_components/MealModalHeader/MealModalHeader';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onClose: () => void;
};

// The header belongs to the view, not the frame, so a view swapped into the same modal brings its own header.
export const MealReadView = ({ meal, plannerId, onClose }: Props) => {
	const canWrite = useCanWrite();

	return (
		<>
			<MealModalHeader meal={meal} onClose={onClose} />
			<Modal.Body px="lg" pt="lg" pb="md">
				<MealModalDishList meal={meal} plannerId={plannerId} />
			</Modal.Body>
			<ActionBar
				bg="chalk.0"
				left={canWrite && <MoveMealButton meal={meal} plannerId={plannerId} />}
			/>
		</>
	);
};
