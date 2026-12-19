import type { DateTime } from 'luxon';

import { listDay } from './listDay';

import type { Page } from '../../_fixtures';

// A desktop list day's "+". It has no accessible name, so it's found as the day's first button.
export const gutterAddButton = (page: Page, date: DateTime) =>
	listDay(page, date).getByRole('button').first();
