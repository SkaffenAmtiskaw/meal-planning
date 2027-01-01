import { moreButton } from './listMoreMenu';

import type { Locator, Page } from '../../_fixtures';
import { focusSettledIn } from '../../_helpers/focusSettledIn';

const pressWith = {
	mouse: (control: Locator) => control.click(),
	keyboard: (control: Locator) => control.press('Enter'),
};

// Deletes a meal from its card's ⋯, which opens a menu on desktop and a sheet on a phone.
export const deleteFromCard = async (
	page: Page,
	meal: string,
	using: keyof typeof pressWith = 'mouse',
) => {
	const press = pressWith[using];
	await press(moreButton(page, meal));
	await focusSettledIn(
		page,
		page.getByRole('menu').or(page.getByRole('dialog')),
	);
	await press(
		page
			.getByRole('menuitem', { name: 'Delete meal' })
			.or(page.getByRole('button', { name: 'Delete meal' })),
	);
};
