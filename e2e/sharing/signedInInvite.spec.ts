import { createUser } from '#factories/user';

import { expect, type Page, signIn, test } from '../_fixtures';
import { inviteToNewPlanner } from '../_helpers/inviteToNewPlanner';
import { calendarPath } from '../_helpers/plannerPaths';
import { signInToNewPlanner } from '../_helpers/signInToNewPlanner';

const expectSignUpFormFor = async (page: Page, email: string) => {
	await expect(
		page.getByText('In order to join Family Meals you must create an account.'),
	).toBeVisible();
	await expect(page.getByText(email, { exact: true })).toBeVisible();
	await expect(page.getByLabel('Create a password')).toBeVisible();
};

test("joining as the signed-in account opens the invite's planner", async ({
	context,
	page,
}) => {
	const {
		invite: { token },
		planner,
	} = await inviteToNewPlanner();
	await signInToNewPlanner(context, { user: { name: 'Adam Admin' } });

	await page.goto(`/invite?token=${token}`);
	await page.getByRole('button', { name: 'Join as Adam Admin' }).click();

	await expect(page).toHaveURL(calendarPath(planner._id));
	// A non-member gets a not-found page at the same URL, so the calendar showing proves the join.
	await expect(page.getByRole('grid')).toBeVisible();
});

test('signing out from the invite card shows the sign-up form for the invited email', async ({
	context,
	page,
}) => {
	const {
		invite: { token, email },
	} = await inviteToNewPlanner();
	await signInToNewPlanner(context, { user: { name: 'Adam Admin' } });

	await page.goto(`/invite?token=${token}`);
	await expect(
		page.getByText("You've been invited to join Family Meals."),
	).toBeVisible();
	await page
		.getByRole('button', { name: 'Sign out and create account' })
		.click();

	await expectSignUpFormFor(page, email);
	await expect(page).toHaveURL(`/invite?token=${token}`);
});

test("a member's Go to planner opens the planner and leaves the invite usable", async ({
	context,
	page,
}) => {
	const {
		invite: { token, email },
		planner,
	} = await inviteToNewPlanner();
	const member = await createUser({
		name: 'Adam Admin',
		planners: [{ planner: planner._id, accessLevel: 'admin' }],
	});
	await signIn(context, member);

	await page.goto(`/invite?token=${token}`);
	await expect(
		page.getByText('This account is already a member of Family Meals.'),
	).toBeVisible();
	await expect(
		page.getByRole('button', { name: 'Join as Adam Admin' }),
	).toHaveCount(0);
	await page.getByRole('link', { name: 'Go to planner' }).click();

	await expect(page).toHaveURL(calendarPath(planner._id));

	await context.clearCookies();
	await page.goto(`/invite?token=${token}`);

	await expectSignUpFormFor(page, email);
});
