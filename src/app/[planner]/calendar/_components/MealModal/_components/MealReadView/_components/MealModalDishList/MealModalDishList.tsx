'use client';

import { Stack } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import { DishNote } from '#calendar/_components/DishNote/DishNote';
import { updateDishNote } from '@/_actions/calendar';
import { useCanWrite } from '@/app/[planner]/_components';

import classes from './MealModalDishList.module.css';

import { DishNoteButton } from './_components/DishNoteButton/DishNoteButton';
import { DishNoteEditor } from './_components/DishNoteEditor/DishNoteEditor';
import { MealModalDishRow } from './_components/MealModalDishRow/MealModalDishRow';
import { useOpenNote } from './_hooks/useOpenNote/useOpenNote';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

export const MealModalDishList = ({ meal, plannerId }: Props) => {
	const canWrite = useCanWrite();
	const [openDishId, { openNote, closeNote }, closedDishId] = useOpenNote(
		meal.dishes,
	);

	if (meal.dishes.length === 0) {
		return null;
	}

	return (
		<Stack gap="xs">
			<DishesHeading count={meal.dishes.length} />
			<div className={classes.rows}>
				{meal.dishes.map((dish) => {
					const editing = dish._id === openDishId;

					return (
						<MealModalDishRow
							key={dish._id}
							dish={dish}
							plannerId={plannerId}
							note={
								editing ? (
									<DishNoteEditor
										label={`Note for ${dish.name}`}
										note={dish.note}
										save={(note) =>
											updateDishNote({
												plannerId,
												mealId: meal.id,
												dishId: dish._id,
												note,
											})
										}
										onCancel={closeNote}
										onSaved={closeNote}
									/>
								) : (
									<DishNote note={dish.note} size="sm" />
								)
							}
							action={
								canWrite &&
								!editing && (
									<DishNoteButton
										hasNote={dish.note !== undefined}
										onClick={() => openNote(dish._id)}
										autoFocus={dish._id === closedDishId}
									/>
								)
							}
						/>
					);
				})}
			</div>
		</Stack>
	);
};
