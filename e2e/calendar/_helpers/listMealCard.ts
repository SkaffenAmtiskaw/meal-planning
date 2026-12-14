import type { DateTime } from 'luxon';

import { listDay } from './listDay';

import type { Page } from '../../_fixtures';

/**
 * A meal's card in a list day. A meal card has no role or name, so a screen
 * reader hears nothing when focus lands on one, and a spec finds the card by
 * its test id to check focus on it.
 */
export const listMealCard = (page: Page, date: DateTime, meal: string) =>
	listDay(page, date).getByTestId('meal-card').filter({ hasText: meal });
