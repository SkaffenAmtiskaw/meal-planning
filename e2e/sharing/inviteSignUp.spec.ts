import { uniqueEmail } from '#factories/uniqueEmail';

import {
	type BrowserContext,
	expect,
	latestEmailTo,
	linkInEmail,
	type Page,
	test,
} from '../_fixtures';
import { openPlannerSettings } from '../_helpers/openPlannerSettings';
import { calendarPath } from '../_helpers/plannerPaths';
import { signInToNewPlanner } from '../_helpers/signInToNewPlanner';
import { trySignInWithPassword } from '../_helpers/trySignInWithPassword';
import { expectSignUpFormFor } from './_helpers/expectSignUpFormFor';
import { signUpFromInvite } from './_helpers/signUpFromInvite';

const PASSWORD = 'e2e-password';

/**
 * The owner of "Family Meals" invites a new address on Settings, then the invitee opens the emailed link
 * signed out. A signed-in visitor sees the signed-in card instead of the sign-up form.
 */
const openInviteFromEmail = async (context: BrowserContext, page: Page) => {
	const inviteeEmail = uniqueEmail();
	const { planner } = await signInToNewPlanner(context, {
		accessLevel: 'owner',
		name: 'Family Meals',
	});
	await page.goto('/settings');
	const panel = await openPlannerSettings(page, 'Family Meals');
	await panel.getByLabel('Email address').fill(inviteeEmail);
	await panel.getByRole('button', { name: 'Invite', exact: true }).click();
	// The email goes out before the invite is saved, and the link is invalid until it is.
	await expect(panel.getByText(inviteeEmail, { exact: true })).toBeVisible();

	const link = linkInEmail(await latestEmailTo(inviteeEmail));
	await context.clearCookies();
	await page.goto(link);

	return { inviteeEmail, planner };
};

test('the invite link opens sign-up for the planner', async ({
	context,
	page,
}) => {
	const { inviteeEmail } = await openInviteFromEmail(context, page);

	await expectSignUpFormFor(page, inviteeEmail);
	await expect(page.getByLabel('Name')).toBeVisible();
});

test('signing up adds the user to the planner', async ({ context, page }) => {
	const { inviteeEmail, planner } = await openInviteFromEmail(context, page);

	await signUpFromInvite(page, planner._id, PASSWORD);
	await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();

	// Signing in through the request shares the page's cookies, so the session carries over to the next page.
	expect(await trySignInWithPassword(page, inviteeEmail, PASSWORD)).toBe(true);
	await page.goto('/');

	await expect(page).toHaveURL(calendarPath(planner._id));
});
