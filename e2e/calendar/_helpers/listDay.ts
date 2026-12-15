import type { DateTime } from 'luxon';

import { dayFullName } from './calendarLabels';

import type { Page } from '../../_fixtures';

// A day in the desktop or phone list, found by its full date, which also checks that a screen reader announces it.
// The match is exact, because a name match is otherwise a substring, and the 1st's name is part of the 10th's to the 19th's.
export const listDay = (page: Page, date: DateTime) =>
	page.getByRole('listitem', { name: dayFullName(date), exact: true });
