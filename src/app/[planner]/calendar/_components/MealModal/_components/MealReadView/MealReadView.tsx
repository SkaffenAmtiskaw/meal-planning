import { Modal } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { MealModalDishList } from './_components/MealModalDishList/MealModalDishList';
import { MealModalHeader } from './_components/MealModalHeader/MealModalHeader';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onClose: () => void;
};

// The header is part of this view, not the frame, because edit mode swaps the whole view for one with its own header.
export const MealReadView = ({ meal, plannerId, onClose }: Props) => (
	<>
		<MealModalHeader meal={meal} onClose={onClose} />
		<Modal.Body px="lg" pt="lg" pb="md">
			<MealModalDishList dishes={meal.dishes} plannerId={plannerId} />
		</Modal.Body>
	</>
);
