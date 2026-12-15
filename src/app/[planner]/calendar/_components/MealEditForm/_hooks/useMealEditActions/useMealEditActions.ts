'use client';

import { useDeleteMeal } from '#calendar/_components/_hooks/useDeleteMeal';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { updateMeal } from '@/_actions/calendar';
import type { MealInput } from '@/_actions/calendar/types';

import type { MealEditRunning } from './types';

type Options = {
	plannerId: string;
	meal: CalendarMeal;
	onSaved: (saved: MealInput) => void;
	onDeleted: () => void;
};

/**
 * Saves the meal or deletes it, one at a time. Starting either clears the
 * other's error, so `error` is whichever failed last.
 */
export const useMealEditActions = ({
	plannerId,
	meal,
	onSaved,
	onDeleted,
}: Options) => {
	const submit = useMealFormSubmit(
		(input) => updateMeal({ plannerId, mealId: meal.id, ...input }),
		onSaved,
	);
	const removal = useDeleteMeal({ plannerId, meal, onDeleted });

	const save = (input: MealInput) => {
		removal.reset();
		submit.onSubmit(input);
	};
	const remove = () => {
		submit.reset();
		removal.deleteMeal();
	};
	const running: MealEditRunning =
		submit.status === 'loading' ? 'save' : removal.deleting ? 'delete' : null;

	return { save, remove, error: removal.error ?? submit.error, running };
};
