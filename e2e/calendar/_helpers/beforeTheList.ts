import { DateTime } from 'luxon';

/**
 * A day the desktop and phone lists don't show when they open on today, since
 * they draw two weeks before it, and add a batch or two of three weeks more
 * above it as they open.
 */
export const beforeTheList = () => DateTime.now().minus({ days: 70 });
