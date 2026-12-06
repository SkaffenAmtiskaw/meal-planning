'use client';

import { useState } from 'react';

import type { DateTime } from 'luxon';

import { getListWindowDates } from './getListWindowDates';

interface ListRange {
	// The days the list draws, in order.
	days: DateTime[];
}

/**
 * Which days a calendar list draws: the window around the day it opened on.
 * The selected day follows the scroll, so a window that followed it would
 * redraw the days on every scroll. The opening day is read once instead.
 */
export function useListRange(openingDay: DateTime): ListRange {
	const [anchor] = useState(openingDay);
	return { days: getListWindowDates(anchor) };
}
