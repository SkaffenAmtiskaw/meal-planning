import type { DateTime } from 'luxon';

import { dayFullName } from './calendarLabels';

import type { Page } from '../../_fixtures';

// The heading of today's agenda under the phone month grid, which names the day on show. Pass today's date.
export const agendaHeading = (page: Page, today: DateTime) =>
	page.getByRole('heading', {
		level: 2,
		name: `Today · ${dayFullName(today)}`,
	});
