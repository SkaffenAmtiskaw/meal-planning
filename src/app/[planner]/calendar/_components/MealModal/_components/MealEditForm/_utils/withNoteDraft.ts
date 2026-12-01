import type { MealValues } from '#calendar/_components/_hooks/useMealForm';

import type { NoteDraft } from '../../MealReadView/_hooks/useOpenNote/types';

// The text being typed in a dish's note when editing began, so it isn't lost on the way into the form.
export const withNoteDraft = (
	values: MealValues,
	draft: NoteDraft | null,
): MealValues => {
	if (!draft) return values;

	return {
		...values,
		dishes: values.dishes.map((dish) =>
			dish._id === draft.dishId ? { ...dish, note: draft.text } : dish,
		),
	};
};
