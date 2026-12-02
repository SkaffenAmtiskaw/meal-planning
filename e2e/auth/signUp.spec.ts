import { uniqueEmail } from '#factories/uniqueEmail';

import { expect, latestEmailTo, linkInEmail, test } from '../_fixtures';
import { enterEmail } from './_helpers/enterEmail';

test('a new email creates an account and shows Check your inbox', async ({
	page,
}) => {
	const email = uniqueEmail();

	await page.goto('/');
	await enterEmail(page, email);
	await page.getByLabel('Create a password').fill('e2e-password');
	await page.getByRole('button', { name: 'Create Account' }).click();

	await expect(page.getByText('Check your inbox')).toContainText(email);
});

test('following the verification link signs the new user in, with the name they entered', async ({
	page,
}) => {
	const email = uniqueEmail();
	await page.goto('/');
	await enterEmail(page, email);
	await page.getByLabel('Name (optional)').fill('José');
	await page.getByLabel('Create a password').fill('e2e-password');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByText('Check your inbox')).toBeVisible();

	await page.goto(linkInEmail(await latestEmailTo(email)));

	await expect(page).toHaveURL(/\/calendar$/);
	await expect(page.getByRole('grid')).toBeVisible();

	await page.goto('/settings');

	const userSettings = page.getByRole('tabpanel', { name: 'User Settings' });
	await expect(userSettings.getByText('José', { exact: true })).toBeVisible();
	await page.getByRole('tab', { name: 'Planner Settings' }).click();
	await expect(
		page.getByRole('button', { name: "José's Planner" }),
	).toBeVisible();
});
