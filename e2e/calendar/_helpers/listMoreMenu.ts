import { pickerFor } from './mealModal';

import { expect, type Locator, type Page } from '../../_fixtures';

// A list card's ⋯ button, found by its spoken name, which names the meal. Pass a day to find it only there.
export const moreButton = (where: Page | Locator, mealName: string) =>
	where.getByRole('button', { name: `More actions for ${mealName}` });

// The sheet a phone list card's ⋯ opens, found by its spoken name, which names the meal.
export const phoneMoreMenu = (page: Page, mealName: string) =>
	page.getByRole('dialog', { name: `Actions for ${mealName}`, exact: true });

// Opens the Duplicate to sheet from a phone list card's ⋯, and returns the sheet once it shows.
export const openPhoneDuplicate = async (page: Page, mealName: string) => {
	await moreButton(page, mealName).click();
	await phoneMoreMenu(page, mealName)
		.getByRole('button', { name: 'Duplicate…' })
		.click();
	const sheet = pickerFor(page, 'Duplicate to');
	await expect(sheet).toBeVisible();
	return sheet;
};
