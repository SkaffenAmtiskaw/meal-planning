import { expect, test } from '../_fixtures';
import { inviteToNewPlanner } from '../_helpers/inviteToNewPlanner';
import { signInToNewPlanner } from '../_helpers/signInToNewPlanner';

const createExpiredInvite = () =>
	inviteToNewPlanner({ expiresAt: new Date(Date.now() - 60 * 1000) });

test('an expired invite says it has expired and leads to sign-in', async ({
	page,
}) => {
	const {
		invite: { token, email },
	} = await createExpiredInvite();

	await page.goto(`/invite?token=${token}`);

	await expect(page.getByText('This invite has expired')).toBeVisible();
	await expect(
		page.getByText(`You can still create an account or sign in with ${email}`),
	).toBeVisible();

	await page.getByRole('link', { name: 'Continue to Sign In' }).click();

	await expect(page).toHaveURL('/');
	await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('');
});

test('an expired invite says it has expired when signed in', async ({
	context,
	page,
}) => {
	const {
		invite: { token },
	} = await createExpiredInvite();
	await signInToNewPlanner(context);

	await page.goto(`/invite?token=${token}`);

	await expect(page.getByText('This invite has expired')).toBeVisible();
});
