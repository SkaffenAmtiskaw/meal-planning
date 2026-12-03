import type { Page } from '../../_fixtures';

/**
 * Switches the calendar to its list view. The switcher's radio inputs are hidden, so a user clicks, and the spec
 * finds, the option's text.
 */
export const openList = async (page: Page) => {
	await page.getByText('List', { exact: true }).click();
};
