import { expect, type Page } from '../../_fixtures';

export const expectSignUpFormFor = async (page: Page, email: string) => {
	await expect(
		page.getByText('In order to join Family Meals you must create an account.'),
	).toBeVisible();
	await expect(page.getByText(email, { exact: true })).toBeVisible();
	await expect(page.getByLabel('Create a password')).toBeVisible();
};
