import type { DateTime } from 'luxon';

import { dayFullName } from './calendarLabels';

import type { Page } from '../../_fixtures';

// A day in the desktop or phone list, found by its full date, which also checks that a screen reader announces it.
export const listDay = (page: Page, date: DateTime) =>
	page.getByRole('listitem', { name: dayFullName(date) });
