import type { DateTime } from 'luxon';

import { expect, type Page } from '../../_fixtures';

// Waits for focus to land on a month grid day with no meals. Such a day is named by its number alone, so a day that still has a meal doesn't pass.
export const expectFocusOnEmptyDay = async (page: Page, date: DateTime) => {
	const focused = page.locator(':focus');
	await expect(focused).toHaveRole('gridcell');
	await expect(focused).toHaveAccessibleName(`${date.day}`);
};
