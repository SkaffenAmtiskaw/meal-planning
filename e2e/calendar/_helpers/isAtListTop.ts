import type { DateTime } from 'luxon';

import { listDay } from './listDay';

import type { Page } from '../../_fixtures';

/**
 * Whether a day in the desktop or phone list sits at the top of the list's
 * scroll region, below the small gap the list leaves above its top day. The
 * region is found as the day's nearest ancestor that scrolls, since nothing a
 * user sees names it.
 */
export const isAtListTop = (page: Page, date: DateTime) =>
	listDay(page, date).evaluate((day) => {
		let region = day.parentElement;
		while (region && getComputedStyle(region).overflowY !== 'auto') {
			region = region.parentElement;
		}
		if (!region) return false;
		const gap =
			day.getBoundingClientRect().top - region.getBoundingClientRect().top;
		return gap >= 0 && gap <= 24;
	});
