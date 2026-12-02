'use client';

import { createFormContext, schemaResolver } from '@mantine/form';

import { zMealValues } from './zMealValues';
import type { MealValues } from './types';

const [MealFormProvider, useMealFormContext, useMealFormBase] =
	createFormContext<MealValues>();

// Only the provider and the context hook leave this file, so the form is always made through useMealForm.
export { MealFormProvider, useMealFormContext };

/**
 * The meal form's values in Mantine Form. The part around the form creates it,
 * so its header and footer can read the values too, such as the picked date.
 * Controlled, because what's drawn from the values, such as the dish count,
 * changes as they do.
 */
export const useMealForm = (initialValues: MealValues) =>
	useMealFormBase({
		mode: 'controlled',
		initialValues,
		validate: schemaResolver(zMealValues),
		// A stopped save's errors stay until the next save. A row shows its mark only while its dish is still nameless.
		clearInputErrorOnChange: false,
	});
