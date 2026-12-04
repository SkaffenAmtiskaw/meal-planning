import { DateTime } from 'luxon';

// A day the desktop and phone lists don't show, since they end on the twentieth day after today.
export const pastTheList = () => DateTime.now().plus({ days: 25 });
