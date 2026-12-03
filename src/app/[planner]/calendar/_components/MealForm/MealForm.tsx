'use client';

import type { ReactNode } from 'react';

import { FormFeedbackAlert } from '@/_components';

import classes from './MealForm.module.css';

import { useMealDishes, useMealFormContext } from '../_hooks/useMealForm';
import type { MealFormSubmit } from '../_hooks/useMealFormSubmit';
import { DishList } from './_components/DishList/DishList';
import { MealFields } from './_components/MealFields/MealFields';
import { MealFormLayout } from './_components/MealFormLayout/MealFormLayout';
import { SavedRecipesColumn } from './_components/SavedRecipesColumn/SavedRecipesColumn';
import { DishLinkingProvider, useDishLinking } from './_hooks/useDishLinking';
import { toMealInput } from './_utils/toMealInput';

type MealFormProps = {
	onSubmit: MealFormSubmit['onSubmit'];
	// What the alert above the dishes shows. Each caller picks it, since a form can have more than one action that fails.
	error: string | null;
	// Each caller brings its own footer, so the form never knows whether it's adding or editing.
	footer: ReactNode;
	// What sits at the end of a phone's scroll, after the dishes.
	end?: ReactNode;
	// For a form that replaces what had focus, so focus lands on its first field.
	autoFocusDate?: boolean;
};

/**
 * The meal form's body: its fields and its dishes. Its values come from the
 * MealFormProvider its caller wraps it in, and the caller decides what saving
 * does and what sits in the footer.
 */
export const MealForm = ({
	onSubmit,
	error,
	footer,
	end,
	autoFocusDate,
}: MealFormProps) => {
	const form = useMealFormContext();
	const { linkedIds } = useMealDishes();
	const linking = useDishLinking();

	return (
		<form
			// Runs only once the values pass, so a nameless dish stops the save with its mark.
			onSubmit={form.onSubmit((values) => onSubmit(toMealInput(values)))}
			className={classes.form}
		>
			<DishLinkingProvider value={linking}>
				<MealFormLayout
					alert={
						<FormFeedbackAlert
							status={error ? 'error' : 'idle'}
							errorMessage={error ?? undefined}
						/>
					}
					meal={<MealFields autoFocusDate={autoFocusDate} />}
					dishes={<DishList onAddDish={linking.addDishWithList} />}
					saved={
						<SavedRecipesColumn
							linkingDish={linking.linkingDish}
							searchRef={linking.searchRef}
							linkedIds={linkedIds}
							onCancelLinking={linking.exitLinking}
							onPick={linking.pickSavedItem}
						/>
					}
					end={end}
					footer={footer}
				/>
			</DishLinkingProvider>
		</form>
	);
};
