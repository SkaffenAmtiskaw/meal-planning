'use client';

import { Stack } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DishesHeading } from '#calendar/_components/DishesHeading/DishesHeading';
import { DishNote } from '#calendar/_components/DishNote/DishNote';
import { updateDishNote } from '@/_actions/calendar';
import { useCanWrite } from '@/app/[planner]/_components';

import classes from './MealModalDishList.module.css';

import type { OpenNote } from '../../_hooks/useOpenNote/types';
import { DishNoteButton } from './_components/DishNoteButton/DishNoteButton';
import { DishNoteEditor } from './_components/DishNoteEditor/DishNoteEditor';
import { MealModalDishRow } from './_components/MealModalDishRow/MealModalDishRow';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	note: OpenNote;
};

export const MealModalDishList = ({ meal, plannerId, note }: Props) => {
	const canWrite = useCanWrite();

	if (meal.dishes.length === 0) {
		return null;
	}

	return (
		<Stack gap="xs">
			<DishesHeading count={meal.dishes.length} />
			<div className={classes.rows}>
				{meal.dishes.map((dish) => {
					const draft = note.draft?.dishId === dish._id ? note.draft : null;

					return (
						<MealModalDishRow
							key={dish._id}
							dish={dish}
							plannerId={plannerId}
							note={
								draft ? (
									<DishNoteEditor
										label={`Note for ${dish.name}`}
										value={draft.text}
										onChange={note.setText}
										save={(text) =>
											updateDishNote({
												plannerId,
												mealId: meal.id,
												dishId: dish._id,
												note: text,
											})
										}
										onCancel={note.closeNote}
										onSaved={note.closeNote}
									/>
								) : (
									<DishNote note={dish.note} size="sm" />
								)
							}
							action={
								canWrite &&
								!draft && (
									<DishNoteButton
										hasNote={Boolean(dish.note)}
										onClick={() => note.openNote(dish._id, dish.note ?? '')}
										autoFocus={dish._id === note.closedDishId}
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
