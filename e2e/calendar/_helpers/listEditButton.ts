import type { DateTime } from 'luxon';

import { listDay } from './listDay';

import type { Page } from '../../_fixtures';

// A meal's Edit button in a list day: the desktop card's button or the phone card's Edit pill.
export const listEditButton = (page: Page, date: DateTime, meal: string) =>
	listDay(page, date).getByRole('button', { name: `Edit ${meal}` });
