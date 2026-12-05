import { expect, test } from '../_fixtures';
import { inviteToNewPlanner } from '../_helpers/inviteToNewPlanner';

test('an expired invite says it has expired and leads to sign-in', async ({
	page,
}) => {
	const {
		invite: { token, email },
	} = await inviteToNewPlanner({
		expiresAt: new Date(Date.now() - 60 * 1000),
	});

	await page.goto(`/invite?token=${token}`);

	await expect(page.getByText('This invite has expired')).toBeVisible();
	await expect(
		page.getByText(`You can still create an account or sign in with ${email}`),
	).toBeVisible();

	await page.getByRole('link', { name: 'Continue to Sign In' }).click();

	await expect(page).toHaveURL('/');
	await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('');
});
