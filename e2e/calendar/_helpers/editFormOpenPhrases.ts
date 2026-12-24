import type { DateTime } from 'luxon';

import { shortDateLabel } from './calendarLabels';

import { expect } from '../../_fixtures';

// What a screen reader says as the Edit Meal form opens for a meal on this date, with focus on its Date button.
export const editFormOpenPhrases = (date: DateTime) => [
	// The dialog's phrase reads out the whole form, which changes with the form's content.
	expect.stringMatching(/^dialog, Edit Meal, .*, modal$/),
	`button, Date ${shortDateLabel(date)}, not expanded, has popup dialog`,
];
