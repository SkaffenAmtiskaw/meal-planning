import type { DateTime } from 'luxon';

import { pickerFor } from './mealModal';
import { mealPickerDay } from './pickerDay';

import type { Page } from '../../_fixtures';

// A list card's Move to… button, found by its spoken name, which starts with its visible text and then names the meal.
export const moveToButton = (page: Page, mealName: string) =>
	page.getByRole('button', { name: `Move to…, ${mealName}` });

// The picker Move to… opens, found by its title, which names it on desktop and on a phone.
export const movePicker = (page: Page) => pickerFor(page, 'Move to');

// A day in the open Move to picker, which opened on the meal's month.
export const movePickerDay = (page: Page, mealDate: DateTime, date: DateTime) =>
	mealPickerDay(movePicker(page), mealDate, date);
