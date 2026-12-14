import { DateTime } from 'luxon';

/**
 * The last day the desktop and phone lists draw when they open on today,
 * three weeks past the twentieth day after it.
 */
export const lastDrawnDay = () => DateTime.now().plus({ days: 41 });
