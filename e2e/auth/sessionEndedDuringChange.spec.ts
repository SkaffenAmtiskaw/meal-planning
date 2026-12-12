import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { calendarPath } from '../_helpers/plannerPaths';
import { signInToNewPlanner } from '../_helpers/signInToNewPlanner';
import { fillMealForm, saveMealForm } from '../calendar/_helpers/mealForm';
import { signInWithPassword } from './_helpers/signInWithPassword';

const PASSWORD = 'e2e-password';

test('a change after the session ends goes to sign-in, then back to the planner', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const pageErrors: Error[] = [];
	page.on('pageerror', (error) => pageErrors.push(error));
	const { planner, user } = await signInToNewPlanner(context, {
		user: { password: PASSWORD },
	});
	await page.goto(calendarPath(planner._id));

	await page.getByRole('button', { name: 'Add Meal' }).click();
	await fillMealForm(page, {
		date: DateTime.now().toISODate(),
		name: 'Late Supper',
	});
	// Stands in for the session ending while the form is open.
	await context.clearCookies();
	await saveMealForm(page);

	await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
	await expect(page.getByText('Unauthorized')).toHaveCount(0);
	expect(pageErrors).toEqual([]);

	await signInWithPassword(page, user.email, PASSWORD);

	await expect(page).toHaveURL(calendarPath(planner._id));
	await expect(page.getByRole('grid')).toBeVisible();
});
