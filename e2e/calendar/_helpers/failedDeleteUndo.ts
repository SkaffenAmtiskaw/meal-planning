import { moreButton } from './listMoreMenu';

import { expect, type Page } from '../../_fixtures';

// Deletes a meal from its card's ⋯, which opens a menu on desktop and a sheet on a phone.
export const deleteFromCard = async (page: Page, meal: string) => {
	await moreButton(page, meal).click();
	await page
		.getByRole('menuitem', { name: 'Delete meal' })
		.or(page.getByRole('button', { name: 'Delete meal' }))
		.click();
};

/**
 * Presses Undo on the bar of a delete that has just saved, and fails it as a
 * dropped connection would, which leaves a red bar with a ×. Every later save
 * on the page fails too.
 */
export const failDeleteUndo = async (page: Page, meal: string) => {
	await expect(
		page.getByText(`Deleted ${meal}`, { exact: true }),
	).toBeVisible();
	await page.route('**/*', async (route) => {
		if (await route.request().headerValue('next-action')) {
			return route.abort();
		}
		return route.fallback();
	});
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(
		page.getByText("Couldn't undo the delete.", { exact: true }),
	).toBeVisible();
};

// The × on the red bar.
export const barClose = (page: Page) =>
	page.getByRole('button', { name: 'Close', exact: true });
