import { DateTime } from 'luxon';

/**
 * A day the desktop and phone lists don't show when they open on today, since
 * they draw three weeks past the twentieth day after it.
 */
export const pastTheList = () => DateTime.now().plus({ days: 50 });
