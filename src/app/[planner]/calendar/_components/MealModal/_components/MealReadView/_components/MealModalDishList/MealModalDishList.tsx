import { Stack } from '@mantine/core';

import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import type { ResolvedDish } from '#calendar/_utils/types';

import classes from './MealModalDishList.module.css';

import { MealModalDishRow } from './_components/MealModalDishRow/MealModalDishRow';

type Props = {
	dishes: ResolvedDish[];
	plannerId: string;
};

// DISHES with its count and a row for each dish. A meal with no dishes draws nothing.
export const MealModalDishList = ({ dishes, plannerId }: Props) => {
	if (dishes.length === 0) {
		return null;
	}

	return (
		<Stack gap="xs">
			<DishesHeading count={dishes.length} />
			<div className={classes.rows}>
				{dishes.map((dish) => (
					<MealModalDishRow key={dish._id} dish={dish} plannerId={plannerId} />
				))}
			</div>
		</Stack>
	);
};
