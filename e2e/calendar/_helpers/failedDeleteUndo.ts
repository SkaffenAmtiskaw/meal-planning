import { moreButton } from './listMoreMenu';

import { expect, type Page, type Route } from '../../_fixtures';

// Deletes a meal from its card's ⋯, which opens a menu on desktop and a sheet on a phone.
export const deleteFromCard = async (page: Page, meal: string) => {
	await moreButton(page, meal).click();
	await page
		.getByRole('menuitem', { name: 'Delete meal' })
		.or(page.getByRole('button', { name: 'Delete meal' }))
		.click();
};

const EVERY_REQUEST = '**/*';

const failSave = async (route: Route) => {
	if (await route.request().headerValue('next-action')) {
		return route.abort();
	}
	return route.fallback();
};

/**
 * Presses Undo on the bar of a change that has just saved, and fails it as a
 * dropped connection would, which leaves a red bar with Try again and a ×. It
 * takes the bar's messages: the change's, such as "Deleted Dinner", and the
 * failed Undo's. Every later save on the page fails too, until `letSavesWork`.
 */
export const failUndo = async (
	page: Page,
	messages: { changed: string; undoFailed: string },
) => {
	await expect(page.getByText(messages.changed, { exact: true })).toBeVisible();
	await page.route(EVERY_REQUEST, failSave);
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(
		page.getByText(messages.undoFailed, { exact: true }),
	).toBeVisible();
};

// Ends the dropped connection `failUndo` started, so the next save goes through.
export const letSavesWork = (page: Page) =>
	page.unroute(EVERY_REQUEST, failSave);

// The button on the red bar that runs the Undo again.
export const tryAgain = (page: Page) =>
	page.getByRole('button', { name: 'Try again' });

// The × on the red bar.
export const barClose = (page: Page) =>
	page.getByRole('button', { name: 'Close', exact: true });
