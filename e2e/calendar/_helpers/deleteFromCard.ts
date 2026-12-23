import { moreButton } from './listMoreMenu';

import type { Page } from '../../_fixtures';

// Deletes a meal from its card's ⋯, which opens a menu on desktop and a sheet on a phone.
export const deleteFromCard = async (page: Page, meal: string) => {
	await moreButton(page, meal).click();
	await page
		.getByRole('menuitem', { name: 'Delete meal' })
		.or(page.getByRole('button', { name: 'Delete meal' }))
		.click();
};
