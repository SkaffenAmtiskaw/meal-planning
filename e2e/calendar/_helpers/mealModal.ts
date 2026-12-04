import type { DateTime } from 'luxon';

import { monthCellName } from './calendarLabels';

import type { Page } from '../../_fixtures';

// The meal modal, found by the meal's name, which also checks that a screen reader announces it.
export const mealModal = (page: Page, name: string) =>
	page.getByRole('dialog', { name });

// A meal's date picker, from the meal modal or a list card, found by the title at its top, which names it, such as "Move to".
export const pickerFor = (page: Page, title: string) =>
	page.getByRole('dialog', { name: title, exact: true });

// Opens a meal's modal from its month cell, where it's the day's only meal, and returns one of its footer buttons.
export const openMealAction = async (
	page: Page,
	date: DateTime,
	meal: string,
	buttonName: string,
) => {
	await page
		.getByRole('gridcell', { name: monthCellName(date, 1) })
		.getByText(meal)
		.click();
	return mealModal(page, meal).getByRole('button', { name: buttonName });
};
