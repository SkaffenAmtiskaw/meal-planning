import type { DateTime } from 'luxon';

import { listDayHeading } from './listDayHeading';

import type { Page } from '../../_fixtures';

// A day in the desktop or phone list, with its meals, found by the heading it holds.
export const listDay = (page: Page, date: DateTime) =>
	page.getByRole('listitem').filter({ has: listDayHeading(page, date) });
