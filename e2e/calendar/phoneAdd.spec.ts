import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { fillMealForm, saveMealForm } from './_helpers/mealForm';

const MEAL_NAME = "Persephone's Spring Risotto";
const DESCRIPTION = 'Studded with six pomegranate seeds';

test('adds a meal from the phone add button', { tag: '@phone-only' }, async ({
	context,
	page,
}) => {
	await openPlannerCalendar(page, context);

	const addMeal = page.getByRole('button', { name: 'Add Meal' });
	await addMeal.click();
	// The form opens on the selected day, so the spec leaves the Date field as it is.
	await fillMealForm(page, { name: MEAL_NAME, description: DESCRIPTION });
	await saveMealForm(page);

	// The phone grid marks a day's meals with dots, so the meal's name shows only in the agenda.
	await expect(page.getByText(MEAL_NAME)).toBeVisible();
	await expect(addMeal).toBeFocused();
});
