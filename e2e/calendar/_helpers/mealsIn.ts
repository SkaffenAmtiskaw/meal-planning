import type { DateTime } from 'luxon';

import { weekCellName } from './calendarLabels';

import type { Page } from '../../_fixtures';

// The meals a week view column shows, in order.
export const mealsIn = (page: Page, date: DateTime, count: number) =>
	page
		.getByRole('gridcell', { name: weekCellName(date, count) })
		.getByText(/^(Breakfast|Lunch|Dinner|Dessert)$/);
