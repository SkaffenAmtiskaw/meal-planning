import { DateTime } from 'luxon';

/**
 * A day six months from today, far past every day the desktop and phone lists
 * draw when they open on today.
 */
export const monthsAhead = () => DateTime.now().plus({ months: 6 });
