'use client';

import { Modal } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { MealModalDishList } from './_components/MealModalDishList/MealModalDishList';
import { MealModalFooter } from './_components/MealModalFooter/MealModalFooter';
import { MealModalHeader } from './_components/MealModalHeader/MealModalHeader';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onClose: () => void;
};

// The header belongs to the view, not the frame, so a view swapped into the same modal brings its own header.
export const MealReadView = ({ meal, plannerId, onClose }: Props) => {
	return (
		<>
			<MealModalHeader meal={meal} onClose={onClose} />
			<Modal.Body px="lg" pt="lg" pb="md">
				<MealModalDishList meal={meal} plannerId={plannerId} />
			</Modal.Body>
			<MealModalFooter meal={meal} plannerId={plannerId} />
		</>
	);
};
